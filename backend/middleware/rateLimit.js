const rateLimit = require("express-rate-limit");

// Brute-force protection: limit attempts per IP in a time window.
// Exported as a factory so tests can create a tiny limit (max: 3).
// Default max comes from LOGIN_RATE_LIMIT_MAX (raise it in local dev / E2E runs,
// keep 10 in production).
const DEFAULT_MAX = Number(process.env.LOGIN_RATE_LIMIT_MAX) || 10;

const createLoginLimiter = ({ windowMs = 15 * 60 * 1000, max = DEFAULT_MAX } = {}) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true, // sends RateLimit-* headers
    legacyHeaders: false,
    message: { message: "Too many login attempts, please try again later" },
  });

module.exports = { createLoginLimiter };
