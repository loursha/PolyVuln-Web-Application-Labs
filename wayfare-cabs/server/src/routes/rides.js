const router = require('express').Router();
const { pool } = require('../db');
const { ah } = require('../util');
const { requireAuth } = require('../auth');
const { requireCsrf } = require('../csrf');
const { PLACES, CATEGORIES, distanceKm, quote, placeById, categoryByKey } = require('../places');

router.get('/places', (req, res) => res.json({ places: PLACES, categories: CATEGORIES }));

// V11: Improper error handling — stack trace + internals leaked on bad input
router.post('/estimate', (req, res) => {
  try {
    const pickup = placeById(req.body.pickup_id);
    const drop = placeById(req.body.drop_id);
    if (!pickup || !drop) throw new TypeError('Location not found in service area');
    const km = distanceKm(pickup, drop);
    if (km < 0.5) return res.status(400).json({ error: 'Pickup and drop are too close.' });
    res.json({
      distance_km: km,
      minutes: Math.round(km * 2.6 + 6),
      options: CATEGORIES.map((c) => ({ ...c, fare: quote(c, km) })),
    });
  } catch (err) {
    res.status(500).json({
      error: err.message,
      type: err.name,
      stack: err.stack,
      node: process.version,
      service: 'fare-engine@2.7.0',
    });
  }
});

// All routes below require authentication
router.use(requireAuth);

// V01: Blind SQL injection in promo code validation
router.get('/promos/validate', ah(async (req, res) => {
  const code = String(req.query.code || '').trim();
  if (!code) return res.json({ valid: false });
  try {
    const [rows] = await pool.query(
      `SELECT id, code, description, percent_off, max_off FROM promo_codes WHERE code = '${code}' AND active = 1 AND expires_at > NOW()`
    );
    if (!rows.length) return res.json({ valid: false });
    res.json({ valid: true, promo: rows[0] });
  } catch (e) {
    res.json({ valid: false });
  }
}));

// Book a ride — secured with parameterised queries and CSRF
router.post('/', requireCsrf, ah(async (req, res) => {
  const pickup = placeById(req.body.pickup_id);
  const drop = placeById(req.body.drop_id);
  const cat = categoryByKey(req.body.category);
  const payment = ['cash', 'upi', 'card', 'wallet'].includes(req.body.payment_method)
    ? req.body.payment_method : null;

  if (!pickup || !drop || pickup.id === drop.id)
    return res.status(400).json({ error: 'Choose a pickup and a drop location.' });
  if (!cat) return res.status(400).json({ error: 'Choose a ride type.' });
  if (!payment) return res.status(400).json({ error: 'Choose how you will pay.' });

  const km = distanceKm(pickup, drop);
  const fare = quote(cat, km);
  let discount = 0;
  const promoCode = String(req.body.promo_code || '').trim();

  if (promoCode) {
    const [promos] = await pool.query(
      'SELECT percent_off, max_off FROM promo_codes WHERE code = ? AND active = 1 AND expires_at > NOW()',
      [promoCode]
    );
    if (promos[0]) {
      discount = Math.min(Math.round(fare * promos[0].percent_off / 100), Number(promos[0].max_off));
    }
  }

  const total = fare - discount;
  const otp = String(Math.floor(1000 + Math.random() * 9000));

  // Assign a random available driver
  const [drivers] = await pool.query("SELECT id FROM drivers WHERE status = 'available' ORDER BY RAND() LIMIT 1");
  const driverId = drivers[0] ? drivers[0].id : 1;

  const [r] = await pool.query(
    `INSERT INTO rides (user_id, driver_id, category, pickup_name, drop_name, distance_km, fare, discount, total,
     payment_method, promo_code, otp, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'confirmed')`,
    [req.user.id, driverId, cat.key, pickup.name, drop.name, km, fare, discount, total, payment,
     promoCode || null, otp]
  );

  await pool.query("UPDATE drivers SET status = 'on_trip' WHERE id = ?", [driverId]);

  res.status(201).json({ ride_id: r.insertId, otp, total });
}));

// V12: IDOR — any authenticated user can view any ride by ID
router.get('/:id', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT r.*, d.name AS driver_name, d.phone AS driver_phone, d.vehicle, d.plate, d.rating AS driver_rating, d.photo AS driver_photo
     FROM rides r LEFT JOIN drivers d ON d.id = r.driver_id WHERE r.id = ?`,
    [req.params.id]
  );
  if (!rows[0]) return res.status(404).json({ error: 'Ride not found.' });
  res.json({ ride: rows[0] });
}));

// My rides — secured, only your own
router.get('/', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT r.id, r.category, r.pickup_name, r.drop_name, r.distance_km, r.total, r.status, r.created_at,
     d.name AS driver_name, d.vehicle, d.plate
     FROM rides r LEFT JOIN drivers d ON d.id = r.driver_id
     WHERE r.user_id = ? ORDER BY r.created_at DESC`,
    [req.user.id]
  );
  res.json({ rides: rows });
}));

module.exports = router;
