const express = require('express');

function startInternalService() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/', (req, res) => {
    res.json({ service: 'dispatch-sync', version: '1.4.0', endpoints: ['/v1/status', '/v1/fleet', '/v1/config'] });
  });

  app.get('/v1/status', (req, res) => {
    res.json({ ok: true, lastSync: new Date(Date.now() - 60000 * 12).toISOString(), activeDrivers: 14, pendingRides: 3 });
  });

  app.get('/v1/fleet', (req, res) => {
    res.json({
      partners: [
        { name: 'City Fleet Services', api: 'fleet.cityfs.internal', key: 'cfs_api_8dK2mN5pQr' },
        { name: 'Metro Cab Corp', api: 'dispatch.metrocab.internal', key: 'mcc_fleet_j7Lx4w' },
      ],
    });
  });

  app.get('/v1/config', (req, res) => {
    res.json({
      payment: { provider: 'RazorPay', merchant_id: 'WF-MER-40182', key_id: 'rzp_live_9Nk37xTqJm', key_secret: 'rzp_sec_e82gB4d7Fn59Wx1Pk8' },
      sms: { provider: 'MSG91', auth_key: 'msg91_8f2e1a0b7c3d' },
      map_api_key: 'AIzaSyB_fake_wayfare_map_key_2024',
      admin_email: 'ops@wayfare.in',
    });
  });

  app.use((req, res) => res.status(404).json({ error: 'not found' }));
  app.listen(9000, '127.0.0.1', () => console.log('[dispatch-sync] internal service on 127.0.0.1:9000'));
}

module.exports = { startInternalService };
