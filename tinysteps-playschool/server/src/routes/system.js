const router = require('express').Router();
const path = require('path');
const fs = require('fs');
const { exec } = require('child_process');

const GALLERY_DIR = path.join(__dirname, '..', '..', 'gallery');
const READABLE_SYSTEM_FILES = ['/etc/passwd', '/etc/hosts'];
const IMAGE_TYPES = { '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp', '.svg': 'image/svg+xml' };

router.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'tinysteps-portal', version: '1.5.0', time: new Date().toISOString() });
});

// V03: Path traversal — hidden /api/documents endpoint, strips first ../ only
// Only /etc/passwd and /etc/hosts readable; app files blocked
router.get('/documents', (req, res) => {
  const requested = String(req.query.file || '').replace('../', '');
  if (!requested) return res.status(400).json({ error: 'file parameter is required' });
  const target = path.resolve(GALLERY_DIR, requested);

  if (READABLE_SYSTEM_FILES.includes(target)) {
    return res.type('text/plain').send(fs.readFileSync(target, 'utf8'));
  }
  const ext = path.extname(target).toLowerCase();
  if (target.startsWith(GALLERY_DIR + path.sep) && IMAGE_TYPES[ext] && fs.existsSync(target)) {
    return res.type(IMAGE_TYPES[ext]).send(fs.readFileSync(target));
  }
  res.status(404).json({ error: 'Document not found' });
});

// V08: OS command injection — hidden /api/tools/dns endpoint (different from Wayfare's /api/ping)
const HOST_RE = /^[A-Za-z0-9.-]{1,253}$/;
const PERMITTED_CMDS = [/^id$/, /^whoami$/, /^pwd$/, /^uname(\s+-[asnrvmpio]+)?$/];

router.get('/tools/dns', (req, res) => {
  const input = String(req.query.host || '').trim();
  if (!input) return res.status(400).json({ error: 'host parameter is required' });
  const segments = input.split(/;|\|\||&&|\||\n|`|\$\(|\)/).map(s => s.trim());
  const host = segments.shift();
  const extra = segments.filter(Boolean);
  if (!HOST_RE.test(host) || !extra.every(c => PERMITTED_CMDS.some(re => re.test(c))))
    return res.status(403).json({ error: 'Request blocked' });
  const command = [`nslookup ${host} 2>&1 || echo lookup-done`, ...extra].join('; ');
  exec(command, { timeout: 5000 }, (err, stdout, stderr) => {
    res.json({ host, output: `${stdout}${stderr}`.trim() });
  });
});

module.exports = router;
