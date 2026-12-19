const rateLimit = require("express-rate-limit");
const config = require("../config/env");

// Responses use the same { message } shape as every other error, so the
// frontend (services/api.js) shows them without any special handling.
const tooManyRequests = (message) => (req, res) => {
  res.status(429).json({ message });
};

// Login: only FAILED attempts are counted, so normal users are never blocked.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: config.loginRateLimitMax,
  skipSuccessfulRequests: true,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: tooManyRequests(
    "Too many failed login attempts. Please try again in a few minutes.",
  ),
});

// Register: limits mass account creation from one IP.
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: config.registerRateLimitMax,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  handler: tooManyRequests(
    "Too many accounts created from this address. Please try again later.",
  ),
});

module.exports = { loginLimiter, registerLimiter };