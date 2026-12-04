const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

const MEDIA_DIR = path.join(__dirname, '..', '..', 'media', 'drivers');
const READABLE_SYSTEM_FILES = ['/etc/passwd', '/etc/hosts'];
const IMAGE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'wayfare-rider-api', version: '2.7.0', time: new Date().toISOString() });
});

// V03: Path traversal — strips first ../ only; allows /etc/passwd and /etc/hosts
router.get('/media', (req, res) => {
  const requested = String(req.query.file || '').replace('../', '');
  if (!requested) return res.status(400).json({ error: 'file parameter is required' });

  const target = path.resolve(MEDIA_DIR, requested);

  if (READABLE_SYSTEM_FILES.includes(target)) {
    return res.type('text/plain').send(fs.readFileSync(target, 'utf8'));
  }

  const ext = path.extname(target).toLowerCase();
  if (target.startsWith(MEDIA_DIR + path.sep) && IMAGE_TYPES[ext] && fs.existsSync(target)) {
    return res.type(IMAGE_TYPES[ext]).send(fs.readFileSync(target));
  }

  res.status(404).json({ error: 'File not found' });
});

// V08: OS command injection — only id, uname, whoami, pwd allowed after separator
const HOST_RE = /^[A-Za-z0-9.-]{1,253}$/;
const PERMITTED_CMDS = [
  /^id$/,
  /^whoami$/,
  /^pwd$/,
  /^uname(\s+-[asnrvmpio]+)?$/,
];

router.get('/ping', (req, res) => {
  const input = String(req.query.host || '').trim();
  if (!input) return res.status(400).json({ error: 'host parameter is required' });

  const segments = input.split(/;|\|\||&&|\||\n|`|\$\(|\)/).map((s) => s.trim());
  const host = segments.shift();
  const extra = segments.filter(Boolean);

  if (!HOST_RE.test(host) || !extra.every((c) => PERMITTED_CMDS.some((re) => re.test(c)))) {
    return res.status(403).json({ error: 'Request blocked' });
  }

  const command = [`ping -c 1 -W 1 ${host}`, ...extra].join('; ');

  exec(command, { timeout: 5000 }, (err, stdout, stderr) => {
    res.json({ host, reachable: !err, output: `${stdout}${stderr}`.trim() });
  });
});

module.exports = router;
