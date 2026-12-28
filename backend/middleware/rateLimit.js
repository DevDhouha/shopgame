const rateLimit = require("express-rate-limit");

// Brute-force protection: limit attempts per IP in a time window.
// Exported as a factory so tests can create a tiny limit (max: 3).
const createLoginLimiter = ({ windowMs = 15 * 60 * 1000, max = 10 } = {}) =>
  rateLimit({
    windowMs,
    max,
    standardHeaders: true, // sends RateLimit-* headers
    legacyHeaders: false,
    message: { message: "Too many login attempts, please try again later" },
  });

module.exports = { createLoginLimiter };
