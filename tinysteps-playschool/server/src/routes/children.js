const router = require('express').Router();
const { pool } = require('../db');
const { ah } = require('../util');
const { requireAuth } = require('../auth');

router.use(requireAuth);

// My children — secured, only parent's own
router.get('/', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.*, (SELECT COUNT(*) FROM attendance WHERE child_id = c.id) AS total_days
     FROM children c WHERE c.parent_id = ? ORDER BY c.name`,
    [req.user.id]
  );
  res.json({ children: rows });
}));

// V12: IDOR — any parent can view any child's profile by ID, no ownership check
router.get('/:id', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.*, u.full_name AS parent_name, u.email AS parent_email, u.phone AS parent_phone
     FROM children c JOIN users u ON u.id = c.parent_id WHERE c.id = ?`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Child not found.' });
  res.json({ child: rows[0] });
}));

// Attendance for a child — also IDOR accessible
router.get('/:id/attendance', ah(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, date, status, note FROM attendance WHERE child_id = ? ORDER BY date DESC LIMIT 60',
    [req.params.id]
  );
  res.json({ attendance: rows });
}));

// Daily reports for a child
router.get('/:id/reports', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT r.id, r.date, r.meals, r.nap_minutes, r.activities, r.teacher_note, t.name AS teacher_name
     FROM daily_reports r LEFT JOIN teachers t ON t.id = r.teacher_id
     WHERE r.child_id = ? ORDER BY r.date DESC LIMIT 30`,
    [req.params.id]
  );
  res.json({ reports: rows });
}));

module.exports = router;
