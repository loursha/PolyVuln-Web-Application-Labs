const crypto = require('crypto');

const COOKIE = 'wf_csrf';

function issueCsrf(req, res, next) {
  if (!req.cookies[COOKIE] || !/^[a-f0-9]{48}$/.test(req.cookies[COOKIE])) {
    const token = crypto.randomBytes(24).toString('hex');
    req.cookies[COOKIE] = token;
    res.cookie(COOKIE, token, { path: '/', secure: true, sameSite: 'strict' });
  }
  next();
}

function requireCsrf(req, res, next) {
  const cookie = req.cookies[COOKIE];
  const header = req.get('x-csrf-token');
  if (
    !cookie || !header || cookie.length !== header.length ||
    !crypto.timingSafeEqual(Buffer.from(cookie), Buffer.from(header))
  ) {
    return res.status(403).json({ error: 'Your session has expired. Refresh the page and try again.' });
  }
  next();
}

module.exports = { issueCsrf, requireCsrf };
