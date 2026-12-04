const router = require('express').Router();
const bcrypt = require('bcryptjs');
const { pool } = require('../db');
const { ah, clean } = require('../util');
const { requireCsrf } = require('../csrf');
const { destroySession } = require('../session');

const DUMMY_HASH = bcrypt.hashSync('wayfare-timing-pad-value', 10);
const USERNAME_RE = /^[a-z0-9._]{4,24}$/;
const EMAIL_RE = /^[^@\s]{1,64}@[^@\s]{1,190}\.[a-z]{2,24}$/i;
const PHONE_RE = /^[6-9]\d{9}$/;

router.get('/csrf', (req, res) => res.json({ ok: true }));

router.get('/me', (req, res) => {
  res.json({ user: req.user || null });
});

// V14: Username enumeration — specific error messages reveal which field is taken
router.post('/register', requireCsrf, ah(async (req, res) => {
  const username = clean(req.body.username, 24).toLowerCase();
  const full_name = clean(req.body.full_name, 80);
  const email = clean(req.body.email, 160).toLowerCase();
  const phone = clean(req.body.phone, 10);
  const password = String(req.body.password || '');

  if (!USERNAME_RE.test(username))
    return res.status(400).json({ error: 'Usernames are 4–24 characters: lowercase letters, numbers, dots or underscores.' });
  if (full_name.length < 2)
    return res.status(400).json({ error: 'Enter your full name.' });
  if (!EMAIL_RE.test(email))
    return res.status(400).json({ error: 'Enter a valid email address.' });
  if (!PHONE_RE.test(phone))
    return res.status(400).json({ error: 'Enter a 10-digit Indian mobile number.' });
  if (password.length < 8 || password.length > 72)
    return res.status(400).json({ error: 'Passwords must be 8–72 characters.' });

  const [byName] = await pool.query('SELECT id FROM users WHERE username = ?', [username]);
  if (byName.length)
    return res.status(409).json({ error: `The username "${username}" is already taken. Choose another one.`, field: 'username' });

  const [byEmail] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
  if (byEmail.length)
    return res.status(409).json({ error: 'An account with this email already exists. Sign in instead.', field: 'email' });

  const hash = await bcrypt.hash(password, 10);
  const [r] = await pool.query(
    "INSERT INTO users (username, full_name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?, 'rider')",
    [username, full_name, email, phone, hash]
  );
  req.session.userId = r.insertId;
  res.status(201).json({ ok: true });
}));

// V13: No rate-limit on login — allows automation/brute-force
router.post('/login', requireCsrf, ah(async (req, res) => {
  const username = clean(req.body.username, 160).toLowerCase();
  const password = String(req.body.password || '').slice(0, 72);

  const [rows] = await pool.query(
    'SELECT id, password_hash FROM users WHERE username = ? OR email = ?',
    [username, username]
  );
  const user = rows[0];
  const ok = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);
  if (!user || !ok)
    return res.status(401).json({ error: 'Incorrect username or password.' });

  // V10: session fixation — session ID is NOT regenerated after login
  req.session.userId = user.id;
  req.session.loginAt = Date.now();
  res.json({ ok: true });
}));

router.post('/logout', requireCsrf, (req, res) => {
  destroySession(req, res);
  res.json({ ok: true });
});

module.exports = router;
