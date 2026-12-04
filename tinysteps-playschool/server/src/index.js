const path = require('path');
const fs = require('fs');
const https = require('https');
const http = require('http');
const express = require('express');
const cookieParser = require('cookie-parser');
const serveIndex = require('serve-index');
const { waitForDb } = require('./db');
const { sessionMiddleware } = require('./session');
const { issueCsrf } = require('./csrf');
const { loadUser } = require('./auth');
const { startInternalService } = require('./internal');

const app = express();
const HTTP_PORT = Number(process.env.PORT || 8080);
const HTTPS_PORT = Number(process.env.HTTPS_PORT || 443);
const CLIENT_DIST = path.join(__dirname, '..', 'public');
const BACKUPS_DIR = path.join(__dirname, '..', 'backups');
const CERTS_DIR = path.join(__dirname, '..', 'certs');

// V09: No X-Frame-Options — allows clickjacking
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  next();
});

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(sessionMiddleware);
app.use(issueCsrf);
app.use(loadUser);

// V05: Directory listing on /backups (different from Wayfare's /logs)
app.use('/backups', express.static(BACKUPS_DIR), serveIndex(BACKUPS_DIR, { icons: true, view: 'details' }));

app.use('/gallery', express.static(path.join(__dirname, '..', 'gallery'), { maxAge: '1d' }));

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/children', require('./routes/children'));
app.use('/api/fees', require('./routes/fees'));
app.use('/api/account', require('./routes/account'));
app.use('/api/teachers', require('./routes/teachers'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/system'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
}

app.use((err, req, res, _next) => {
  console.error('[error]', err.message);
  res.status(err.status || 500).json({ error: err.message });
});

waitForDb().then(() => {
  startInternalService();
  http.createServer(app).listen(HTTP_PORT, '0.0.0.0', () => console.log(`[tinysteps] HTTP on http://0.0.0.0:${HTTP_PORT}`));
  try {
    const keyPath = path.join(CERTS_DIR, 'server.key');
    const certPath = path.join(CERTS_DIR, 'server.crt');
    if (fs.existsSync(keyPath)) {
      https.createServer({ key: fs.readFileSync(keyPath), cert: fs.readFileSync(certPath) }, app)
        .listen(HTTPS_PORT, '0.0.0.0', () => console.log(`[tinysteps] HTTPS on https://0.0.0.0:${HTTPS_PORT} (self-signed)`));
    } else {
      console.log('[tinysteps] No certs found — run scripts/gen-cert.sh');
    }
  } catch (e) { console.log('[tinysteps] HTTPS failed:', e.message); }
}).catch(e => { console.error(e); process.exit(1); });
