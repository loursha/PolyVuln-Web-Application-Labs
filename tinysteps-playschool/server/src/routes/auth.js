const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { ah, clean } = require('../util');
const { requireCsrf } = require('../csrf');
const { destroySession } = require('../session');

const DUMMY_HASH = bcrypt.hashSync('tinysteps-timing-pad', 10);
const EMAIL_RE = /^[^@\s]{1,64}@[^@\s]{1,190}\.[a-z]{2,24}$/i;

router.get('/csrf', (req, res) => res.json({ ok: true }));
router.get('/me', (req, res) => res.json({ user: req.user || null }));

// V14: Username enumeration — specific error reveals if email exists
router.post('/register', requireCsrf, ah(async (req, res) => {
  const full_name = clean(req.body.full_name, 80);
  const email = clean(req.body.email, 160).toLowerCase();
  const phone = clean(req.body.phone, 10);
  const password = String(req.body.password || '');
  const child_name = clean(req.body.child_name, 80);

  if (full_name.length < 2) return res.status(400).json({ error: 'Enter your full name.' });
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!/^[6-9]\d{9}$/.test(phone)) return res.status(400).json({ error: 'Enter a 10-digit mobile number.' });
  if (password.length < 8 || password.length > 72) return res.status(400).json({ error: 'Password must be 8–72 characters.' });
  if (child_name.length < 2) return res.status(400).json({ error: "Enter your child's name." });

  const [byEmail] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (byEmail.length)
    return res.status(409).json({ error: `The email "${email}" is already registered. Sign in instead.`, field: 'email' });

  const hash = await bcrypt.hash(password, 10);
  const [r] = await pool.query(
    "INSERT INTO users (email, full_name, phone, password_hash, role) VALUES (?, ?, ?, ?, 'parent')",
    [email, full_name, phone, hash]
  );
  // Create child record linked to parent
  await pool.query('INSERT INTO children (parent_id, name) VALUES (?, ?)', [r.insertId, child_name]);
  req.session.userId = r.insertId;
  res.status(201).json({ ok: true });
}));

// V13: No rate-limit on login
router.post('/login', requireCsrf, ah(async (req, res) => {
  const email = clean(req.body.email, 160).toLowerCase();
  const password = String(req.body.password || '').slice(0, 72);
  const [rows] = await pool.query('SELECT id, password_hash FROM users WHERE email = ?', [email]);
  const user = rows[0];
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok) return res.status(401).json({ error: 'Incorrect email or password.' });
  // V10: session fixation — not regenerated
  req.session.userId = user.id;
  req.session.loginAt = Date.now();
  res.json({ ok: true });
}));

router.post('/logout', requireCsrf, (req, res) => {
  destroySession(req, res);
  res.json({ ok: true });
});

module.exports = router;
