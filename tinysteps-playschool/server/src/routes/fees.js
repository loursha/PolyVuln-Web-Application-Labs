const router = require('express').Router();
const { pool } = require('../db');
const { ah } = require('../util');
const { requireAuth } = require('../auth');

// V11: Improper error handling — fee calculator is public and leaks stack traces
router.post('/calculate', (req, res) => {
  try {
    const program = req.body.program;
    const months = Number(req.body.months);
    const RATES = { playgroup: 8500, nursery: 9500, lkg: 10500, ukg: 11000 };
    const rate = RATES[program];
    if (!rate) throw new TypeError(`Unknown program: ${program}`);
    if (!months || months < 1) throw new RangeError('months must be at least 1');
    const total = rate * months;
    const gst = Math.round(total * 0.18);
    res.json({ program, months, rate, subtotal: total, gst, total: total + gst });
  } catch (err) {
    res.status(500).json({ error: err.message, type: err.name, stack: err.stack, service: 'fee-engine@1.5.0' });
  }
});

router.use(requireAuth);

// Fee summary for the logged-in parent's children
router.get('/', ah(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT f.*, c.name AS child_name FROM fees f
     JOIN children c ON c.id = f.child_id
     WHERE c.parent_id = ? ORDER BY f.due_date DESC`,
    [req.user.id]
  );
  res.json({ fees: rows });
}));

// V01: Blind SQL injection — receipt lookup by receipt number
// Different endpoint than Wayfare's promo validation
router.get('/receipt', ah(async (req, res) => {
  const receipt_no = String(req.query.receipt_no || '').trim();
  if (!receipt_no) return res.json({ found: false });
  try {
    const [rows] = await pool.query(
      `SELECT id, child_id, amount, term, receipt_no, status FROM fees WHERE receipt_no = '${receipt_no}' AND status = 'paid'`
    );
    if (!rows.length) return res.json({ found: false });
    const fee = rows[0];
    const [child] = await pool.query('SELECT name FROM children WHERE id = ?', [fee.child_id]);
    res.json({ found: true, receipt: { ...fee, child_name: child[0]?.name } });
  } catch (e) {
    res.json({ found: false });
  }
}));

module.exports = router;
