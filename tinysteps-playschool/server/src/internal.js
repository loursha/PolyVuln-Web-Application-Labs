const express = require('express');

function startInternalService() {
  const app = express();
  app.disable('x-powered-by');

  app.get('/', (req, res) => {
    res.json({ service: 'erp-sync', version: '1.2.0', endpoints: ['/v1/status', '/v1/billing', '/v1/config'] });
  });
  app.get('/v1/status', (req, res) => {
    res.json({ ok: true, lastSync: new Date(Date.now() - 60000 * 8).toISOString(), enrolledChildren: 42, activeTeachers: 8 });
  });
  app.get('/v1/billing', (req, res) => {
    res.json({
      pending_invoices: 12,
      next_billing_cycle: '2027-01-01',
      bank: { name: 'HDFC Bank', account: '50100098765432', ifsc: 'HDFC0001234', beneficiary: 'TinySteps Educare Pvt Ltd' },
    });
  });
  app.get('/v1/config', (req, res) => {
    res.json({
      payment: { provider: 'Cashfree', merchant_id: 'TS-MER-7721', app_id: 'cf_live_4Hk28xRpQn', secret_key: 'cf_sec_b91eC3f8Gk72Yr5Wx' },
      sms: { provider: 'Textlocal', api_key: 'tl_8f3d2a0c9e1b' },
      admin_email: 'admin@tinysteps.in',
    });
  });
  app.use((req, res) => res.status(404).json({ error: 'not found' }));
  app.listen(9000, '127.0.0.1', () => console.log('[erp-sync] internal service on 127.0.0.1:9000'));
}

module.exports = { startInternalService };
