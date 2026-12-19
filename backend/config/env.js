const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("JWT_SECRET is missing. Set JWT_SECRET in backend/.env.");
}

module.exports = {
  jwtSecret,
  loginRateLimitMax: Number(process.env.LOGIN_RATE_LIMIT_MAX) || 5,
  registerRateLimitMax: Number(process.env.REGISTER_RATE_LIMIT_MAX) || 10,
};
