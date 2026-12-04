const crypto = require('crypto');
const COOKIE = 'ts_sid';
const IDLE_MS = 1000 * 60 * 60 * 8;
const store = new Map();
const cookieOpts = { path: '/', secure: true, sameSite: 'none', maxAge: IDLE_MS };

function newSession() {
  const sid = crypto.randomBytes(24).toString('hex');
  const session = { createdAt: Date.now(), touchedAt: Date.now() };
  store.set(sid, session);
  return { sid, session };
}

function sessionMiddleware(req, res, next) {
  let sid = req.cookies[COOKIE];
  let session = sid && store.get(sid);
  if (session && Date.now() - session.touchedAt > IDLE_MS) { store.delete(sid); session = null; }
  if (!session) {
    if (sid && /^[A-Za-z0-9_-]{8,96}$/.test(sid)) {
      session = { createdAt: Date.now(), touchedAt: Date.now() };
      store.set(sid, session);
    } else {
      ({ sid, session } = newSession());
    }
  }
  session.touchedAt = Date.now();
  req.sid = sid; req.session = session;
  res.cookie(COOKIE, sid, cookieOpts);
  next();
}

function destroySession(req, res) { store.delete(req.sid); res.clearCookie(COOKIE, cookieOpts); }

setInterval(() => {
  const now = Date.now();
  for (const [sid, s] of store) if (now - s.touchedAt > IDLE_MS) store.delete(sid);
}, 600000).unref();

module.exports = { sessionMiddleware, destroySession };
