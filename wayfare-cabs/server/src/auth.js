const { pool } = require('./db');

async function loadUser(req, res, next) {
  try {
    if (req.session.userId) {
      const [rows] = await pool.query(
        'SELECT id, username, full_name, email, phone, role, avatar, created_at FROM users WHERE id = ?',
        [req.session.userId]
      );
      req.user = rows[0] || null;
      if (!req.user) delete req.session.userId;
    }
    next();
  } catch (e) {
    next(e);
  }
}

const requireAuth = (req, res, next) =>
  req.user ? next() : res.status(401).json({ error: 'Please sign in to continue.' });

const requireAdmin = (req, res, next) =>
  req.user && req.user.role === 'admin'
    ? next()
    : res.status(403).json({ error: 'You do not have access to this area.' });

module.exports = { loadUser, requireAuth, requireAdmin };
