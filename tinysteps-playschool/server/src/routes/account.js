const router = require('express').Router();
const https = require('https');
const http = require('http');
const { pool } = require('../db');
const { ah, clean } = require('../util');
const { requireAuth } = require('../auth');
const { requireCsrf } = require('../csrf');

router.use(requireAuth);

// V18: Admin creds in authenticated profile response — only logged-in users see it
router.get('/profile', (req, res) => {
  res.json({
    user: req.user,
    _config: '<!-- portal admin: admin@tinysteps.in / TinySteps@2024 -->',
  });
});

// Profile update — secured
router.put('/profile', requireCsrf, ah(async (req, res) => {
  const full_name = clean(req.body.full_name, 80);
  if (full_name.length < 2) return res.status(400).json({ error: 'Enter your full name.' });
  await pool.query('UPDATE users SET full_name = ? WHERE id = ?', [full_name, req.user.id]);
  res.json({ ok: true });
}));

// V04: CSRF — phone change accepts GET without CSRF token (different from Wayfare's email)
router.all('/phone', ah(async (req, res) => {
  const phone = (req.body && req.body.phone) || req.query.phone;
  if (!phone || !/^[6-9]\d{9}$/.test(phone))
    return res.status(400).json({ error: 'Enter a valid 10-digit mobile number.' });
  await pool.query('UPDATE users SET phone = ? WHERE id = ?', [phone, req.user.id]);
  res.json({ message: 'Phone number updated.', phone });
}));

// V19: SSRF — child photo upload from URL (different from Wayfare's avatar import)
router.post('/child-photo', ah(async (req, res) => {
  const childId = Number(req.body.child_id);
  const url = clean(req.body.url, 2048);
  if (!childId) return res.status(400).json({ error: 'Specify a child.' });
  if (!/^https?:\/\//i.test(url))
    return res.status(400).json({ error: 'Enter a URL starting with http:// or https://' });

  const fetcher = url.startsWith('https') ? https : http;
  const fetchUrl = (target) => new Promise((resolve, reject) => {
    const r = fetcher.get(target, { timeout: 5000, rejectUnauthorized: false }, (resp) => {
      const chunks = [];
      resp.on('data', (c) => chunks.push(c));
      resp.on('end', () => resolve({ status: resp.statusCode, headers: resp.headers, body: Buffer.concat(chunks) }));
    });
    r.on('error', reject);
    r.on('timeout', () => { r.destroy(); reject(new Error('Request timed out')); });
  });

  let resp;
  try { resp = await fetchUrl(url); }
  catch (e) { return res.status(502).json({ error: 'Could not fetch that URL.', detail: e.message }); }

  const ct = String(resp.headers['content-type'] || '');
  if (!ct.startsWith('image/')) {
    return res.status(422).json({
      error: 'That URL does not point to an image.',
      content_type: ct,
      body_preview: resp.body.toString('utf8').slice(0, 2000),
    });
  }

  const dataUrl = `data:${ct.split(';')[0]};base64,${resp.body.toString('base64')}`;
  await pool.query('UPDATE children SET photo = ? WHERE id = ?', [dataUrl, childId]);
  res.json({ photo: dataUrl });
}));

module.exports = router;
