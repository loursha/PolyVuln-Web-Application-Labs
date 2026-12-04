const router = require('express').Router();
const { pool } = require('../db');
const { ah, isUnsafeMarkup } = require('../util');
const { requireAuth } = require('../auth');
const { requireCsrf } = require('../csrf');

// V02-reflected: Reflected XSS in help search — blocks <script>, <img> and alert
router.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (isUnsafeMarkup(q))
    return res.status(400).json({ error: 'Your search contains characters we cannot process.' });

  // Intentionally returns unescaped HTML
  const heading = q
    ? `Search results for <em>${q}</em>`
    : 'Enter a search term above.';

  res.json({
    heading,
    results: q ? [
      { title: 'How do I cancel a ride?', body: 'You can cancel within 2 minutes of booking at no charge.' },
      { title: 'What payment methods do you accept?', body: 'Cash, UPI, credit/debit cards and Wayfare Wallet.' },
      { title: 'How is the fare calculated?', body: 'Base fare + per-kilometre charge. See the fare estimate before you book.' },
    ] : [],
  });
});

// V02-stored: Stored XSS in ride feedback — blocks <script>, <img> and alert
router.post('/ride/:id', requireAuth, requireCsrf, ah(async (req, res) => {
  const rating = Math.min(5, Math.max(1, parseInt(req.body.rating, 10) || 5));
  const comment = String(req.body.comment || '').trim();
  if (comment.length < 3) return res.status(400).json({ error: 'Write a few words about your experience.' });
  if (isUnsafeMarkup(comment))
    return res.status(400).json({ error: 'Your feedback contains content we cannot publish.' });

  // Confirm ride exists
  const [ride] = await pool.query('SELECT id FROM rides WHERE id = ?', [req.params.id]);
  if (!ride.length) return res.status(404).json({ error: 'Ride not found.' });

  await pool.query(
    'INSERT INTO feedback (ride_id, user_id, rating, comment) VALUES (?, ?, ?, ?)',
    [req.params.id, req.user.id, rating, comment]
  );
  res.status(201).json({ ok: true });
}));

// Read feedback for a ride
router.get('/ride/:id', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT f.id, f.rating, f.comment, f.created_at, u.full_name
     FROM feedback f JOIN users u ON u.id = f.user_id
     WHERE f.ride_id = ? ORDER BY f.created_at DESC`,
    [req.params.id]
  );
  res.json({ feedback: rows });
}));

module.exports = router;
