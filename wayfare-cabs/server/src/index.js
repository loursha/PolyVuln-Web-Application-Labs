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
const LOGS_DIR = path.join(__dirname, '..', 'logs');
const CERTS_DIR = path.join(__dirname, '..', 'certs');

// Security headers — V09: intentionally no X-Frame-Options for clickjacking
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  // No X-Frame-Options or frame-ancestors CSP — allows clickjacking
  next();
});

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(sessionMiddleware);
app.use(issueCsrf);
app.use(loadUser);

// V05: Directory listing on /logs
app.use('/logs', express.static(LOGS_DIR), serveIndex(LOGS_DIR, { icons: true, view: 'details' }));

// Static assets
app.use('/static', express.static(path.join(__dirname, '..', 'media'), { maxAge: '1d' }));

// API routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/rides', require('./routes/rides'));
app.use('/api/account', require('./routes/account'));
app.use('/api/feedback', require('./routes/feedback'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api', require('./routes/system'));
app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

// SPA fallback
if (fs.existsSync(CLIENT_DIST)) {
  app.use(express.static(CLIENT_DIST));
  app.get('*', (req, res) => res.sendFile(path.join(CLIENT_DIST, 'index.html')));
}

// Catch-all error handler — V11 (additional): sanitised in production paths but not here
app.use((err, req, res, _next) => {
  console.error('[error]', err.message);
  res.status(err.status || 500).json({ error: err.message });
});

// Startup
waitForDb()
  .then(() => {
    startInternalService();

    // HTTP server
    http.createServer(app).listen(HTTP_PORT, '0.0.0.0', () => {
      console.log(`[wayfare] HTTP on http://0.0.0.0:${HTTP_PORT}`);
    });

    // V07: Self-signed HTTPS — generate cert if missing, serve on 443
    try {
      let key, cert;
      if (fs.existsSync(path.join(CERTS_DIR, 'server.key'))) {
        key = fs.readFileSync(path.join(CERTS_DIR, 'server.key'));
        cert = fs.readFileSync(path.join(CERTS_DIR, 'server.crt'));
      }
      if (key && cert) {
        https.createServer({ key, cert }, app).listen(HTTPS_PORT, '0.0.0.0', () => {
          console.log(`[wayfare] HTTPS on https://0.0.0.0:${HTTPS_PORT} (self-signed)`);
        });
      } else {
        console.log('[wayfare] No certs found — HTTPS disabled. Run scripts/gen-cert.sh to create them.');
      }
    } catch (e) {
      console.log('[wayfare] HTTPS setup failed:', e.message);
    }
  })
  .catch((e) => {
    console.error(e);
    process.exit(1);
  });
