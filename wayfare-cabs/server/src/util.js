const ah = (fn) => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
const isUnsafeMarkup = (s) => /<\s*\/?\s*script\b|alert/i.test(String(s || ''));
const clean = (s, max = 200) => String(s ?? '').trim().slice(0, max);

module.exports = { ah, isUnsafeMarkup, clean };
