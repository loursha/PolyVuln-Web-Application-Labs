const router = require('express').Router();
const { pool } = require('../db');
const { ah, isUnsafeMarkup } = require('../util');
const { requireAuth } = require('../auth');
const { requireCsrf } = require('../csrf');

// V02a: Reflected XSS in teacher directory search — blocks script and alert, allows img
router.get('/search', (req, res) => {
  const q = String(req.query.q || '').trim();
  if (isUnsafeMarkup(q))
    return res.status(400).json({ error: 'Your search contains characters we cannot process.' });
  const heading = q
    ? `Results for <em>${q}</em>`
    : 'Enter a teacher name or subject to search.';
  res.json({ heading, results: [] });
});

// Teacher directory — public after auth
router.get('/', requireAuth, ah(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, name, qualification, subject, phone, photo, joined_at FROM teachers ORDER BY name'
  );
  res.json({ teachers: rows });
}));

// V02b: Stored XSS in parent comments on daily reports — blocks script and alert, allows img
router.post('/report/:id/comment', requireAuth, requireCsrf, ah(async (req, res) => {
  const comment = String(req.body.comment || '').trim();
  if (comment.length < 3) return res.status(400).json({ error: 'Write at least a few words.' });
  if (isUnsafeMarkup(comment))
    return res.status(400).json({ error: 'Your comment contains content we cannot publish.' });
  const [report] = await pool.query('SELECT id FROM daily_reports WHERE id = ?', [req.params.id]);
  if (!report.length) return res.status(404).json({ error: 'Report not found.' });
  await pool.query(
    'INSERT INTO report_comments (report_id, user_id, comment) VALUES (?, ?, ?)',
    [req.params.id, req.user.id, comment]
  );
  res.status(201).json({ ok: true });
}));

// Read comments for a report
router.get('/report/:id/comments', requireAuth, ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.id, c.comment, c.created_at, u.full_name
     FROM report_comments c JOIN users u ON u.id = c.user_id
     WHERE c.report_id = ? ORDER BY c.created_at DESC`,
    [req.params.id]
  );
  res.json({ comments: rows });
}));

module.exports = router;
