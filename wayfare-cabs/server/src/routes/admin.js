const router = require('express').Router();
const { pool } = require('../db');
const { ah } = require('../util');
const { requireAuth, requireAdmin } = require('../auth');

// V17: Broken access control — /api/admin/drivers is only behind requireAuth, not requireAdmin
// Any logged-in rider can access the drivers management page
router.get('/drivers', requireAuth, ah(async (req, res) => {
  const [drivers] = await pool.query(
    'SELECT id, name, phone, vehicle, plate, rating, status, photo, joined_at FROM drivers ORDER BY id'
  );
  res.json({ drivers });
}));

// All other admin routes are properly protected
router.use(requireAdmin);

router.get('/stats', ah(async (req, res) => {
  const [[rides]] = await pool.query(
    "SELECT COUNT(*) AS total, COALESCE(SUM(CASE WHEN status = 'completed' THEN total END), 0) AS revenue FROM rides"
  );
  const [[riders]] = await pool.query("SELECT COUNT(*) AS n FROM users WHERE role = 'rider'");
  const [[driverCount]] = await pool.query('SELECT COUNT(*) AS n FROM drivers');
  const [monthly] = await pool.query(
    "SELECT DATE_FORMAT(created_at, '%Y-%m') AS ym, DATE_FORMAT(created_at, '%b') AS month, COUNT(*) AS rides, COALESCE(SUM(total), 0) AS revenue FROM rides GROUP BY ym, month ORDER BY ym DESC LIMIT 6"
  );
  const [categories] = await pool.query(
    "SELECT category AS name, COUNT(*) AS value FROM rides GROUP BY category ORDER BY value DESC"
  );
  const [recent] = await pool.query(
    `SELECT r.id, r.pickup_name, r.drop_name, r.total, r.status, r.created_at, u.full_name AS rider
     FROM rides r JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC LIMIT 8`
  );
  res.json({
    totals: { rides: rides.total, revenue: rides.revenue, riders: riders.n, drivers: driverCount.n },
    monthly: monthly.reverse(),
    categories,
    recent,
  });
}));

router.get('/rides', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT r.*, u.full_name AS rider, u.phone AS rider_phone,
     d.name AS driver_name, d.phone AS driver_phone
     FROM rides r JOIN users u ON u.id = r.user_id LEFT JOIN drivers d ON d.id = r.driver_id
     ORDER BY r.created_at DESC`
  );
  res.json({ rides: rows });
}));

router.get('/users', ah(async (req, res) => {
  const [users] = await pool.query(
    `SELECT u.id, u.username, u.full_name, u.email, u.phone, u.role, u.created_at,
     (SELECT COUNT(*) FROM rides WHERE user_id = u.id) AS ride_count
     FROM users u ORDER BY u.id`
  );
  res.json({ users });
}));

router.get('/promos', ah(async (req, res) => {
  const [promos] = await pool.query('SELECT * FROM promo_codes ORDER BY id');
  res.json({ promos });
}));

module.exports = router;
