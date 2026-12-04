const router = require('express').Router();
const { pool } = require('../db');
const { ah } = require('../util');
const { requireAuth, requireAdmin } = require('../auth');

// V17: Broken access — /api/admin/enquiries accessible to any logged-in parent
// (different from Wayfare's /api/admin/drivers)
router.get('/enquiries', requireAuth, ah(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT id, parent_name, email, phone, child_name, child_age, message, status, created_at FROM enquiries ORDER BY created_at DESC'
  );
  res.json({ enquiries: rows });
}));

// All other admin routes properly protected
router.use(requireAdmin);

router.get('/stats', ah(async (req, res) => {
  const [[children]] = await pool.query('SELECT COUNT(*) AS n FROM children');
  const [[parents]] = await pool.query("SELECT COUNT(*) AS n FROM users WHERE role = 'parent'");
  const [[teachers]] = await pool.query('SELECT COUNT(*) AS n FROM teachers');
  const [[feesPaid]] = await pool.query("SELECT COALESCE(SUM(amount), 0) AS total FROM fees WHERE status = 'paid'");
  const [[feesPending]] = await pool.query("SELECT COALESCE(SUM(amount), 0) AS total FROM fees WHERE status = 'pending'");
  const [monthly] = await pool.query(
    "SELECT DATE_FORMAT(paid_at, '%Y-%m') AS ym, DATE_FORMAT(paid_at, '%b') AS month, SUM(amount) AS revenue FROM fees WHERE status = 'paid' GROUP BY ym, month ORDER BY ym DESC LIMIT 6"
  );
  const [programs] = await pool.query(
    "SELECT program AS name, COUNT(*) AS value FROM children GROUP BY program"
  );
  res.json({
    totals: { children: children.n, parents: parents.n, teachers: teachers.n, fees_collected: feesPaid.total, fees_pending: feesPending.total },
    monthly: monthly.reverse(),
    programs,
  });
}));

router.get('/children', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT c.*, u.full_name AS parent_name, u.phone AS parent_phone
     FROM children c JOIN users u ON u.id = c.parent_id ORDER BY c.name`
  );
  res.json({ children: rows });
}));

router.get('/users', ah(async (req, res) => {
  const [users] = await pool.query(
    'SELECT id, email, full_name, phone, role, created_at FROM users ORDER BY id'
  );
  res.json({ users });
}));

router.get('/teachers', ah(async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM teachers ORDER BY name');
  res.json({ teachers: rows });
}));

module.exports = router;
