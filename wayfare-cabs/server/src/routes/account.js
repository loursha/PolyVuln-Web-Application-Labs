const router = require('express').Router();
const https = require('https');
const http = require('http');
const { pool } = require('../db');
const { ah, clean, isUnsafeMarkup } = require('../util');
const { requireAuth } = require('../auth');
const { requireCsrf } = require('../csrf');

router.use(requireAuth);

// Profile — read
// V18: Admin credentials leaked as an HTML-safe field inside the authenticated profile response.
// Only visible to logged-in users who inspect the JSON (network tab / API call).
router.get('/profile', (req, res) => {
  res.json({
    user: req.user,
    _debug_note: '<!-- staging admin: admin / WayFare@2024 -->',
  });
});

// Profile update — secured with CSRF and param allow-list
router.put('/profile', requireCsrf, ah(async (req, res) => {
  const full_name = clean(req.body.full_name, 80);
  const phone = clean(req.body.phone, 10);
  if (full_name.length < 2) return res.status(400).json({ error: 'Enter your full name.' });
  await pool.query('UPDATE users SET full_name = ?, phone = ? WHERE id = ?', [full_name, phone, req.user.id]);
  res.json({ ok: true });
}));

// V04: CSRF — email change accepts GET with query param and has no CSRF check
router.all('/email', ah(async (req, res) => {
  const email = (req.body && req.body.email) || req.query.email;
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email))
    return res.status(400).json({ error: 'Enter a valid email address.' });
  const [taken] = await pool.query('SELECT id FROM users WHERE email = ? AND id <> ?', [email, req.user.id]);
  if (taken.length) return res.status(409).json({ error: 'That email is already in use.' });
  await pool.query('UPDATE users SET email = ? WHERE id = ?', [email, req.user.id]);
  res.json({ message: 'Email address updated.', email });
}));

// V19: SSRF — fetch any URL to set a profile photo
router.post('/avatar', ah(async (req, res) => {
  const url = clean(req.body.url, 2048);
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
  try {
    resp = await fetchUrl(url);
  } catch (e) {
    return res.status(502).json({ error: 'Could not fetch that URL.', detail: e.message });
  }

  const contentType = String(resp.headers['content-type'] || '');
  if (!contentType.startsWith('image/')) {
    return res.status(422).json({
      error: 'That URL does not point to an image.',
      content_type: contentType,
      body_preview: resp.body.toString('utf8').slice(0, 2000),
    });
  }

  const dataUrl = `data:${contentType.split(';')[0]};base64,${resp.body.toString('base64')}`;
  await pool.query('UPDATE users SET avatar = ? WHERE id = ?', [dataUrl, req.user.id]);
  res.json({ avatar: dataUrl });
}));

router.delete('/avatar', requireCsrf, ah(async (req, res) => {
  await pool.query('UPDATE users SET avatar = NULL WHERE id = ?', [req.user.id]);
  res.json({ ok: true });
}));

module.exports = router;
