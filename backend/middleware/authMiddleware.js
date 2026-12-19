const jwt = require("jsonwebtoken");
const config = require("../config/env");
const AppError = require("../utils/AppError");
const { User } = require("../models/userModel");

const OBJECT_ID_REGEX = /^[a-f\d]{24}$/i;

// Protects a route: requires "Authorization: Bearer <token>".
// On success, req.user is the logged-in user's document, so controllers can
// keep using req.user.id (string) exactly as before.
// Express 5 forwards anything thrown here to the central error handler.
const protect = async (req, res, next) => {
  // 1. Get token from request header
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    throw new AppError("Not authorized. No token provided.", 401);
  }

  // 2. Extract token
  const token = authHeader.split(" ")[1];

  // 3. Verify token (signature + expiry). Only HS256 is accepted.
  let decoded;
  try {
    decoded = jwt.verify(token, config.jwtSecret, { algorithms: ["HS256"] });
  } catch {
    throw new AppError("Not authorized. Invalid or expired token.", 401);
  }

  if (typeof decoded.id !== "string" || !OBJECT_ID_REGEX.test(decoded.id)) {
    throw new AppError("Not authorized. Invalid or expired token.", 401);
  }

  // 4. Make sure the account still exists (it may have been deleted)
  const user = await User.findById(decoded.id).select("_id name email");

  if (!user) {
    throw new AppError("Not authorized. User no longer exists.", 401);
  }

  // 5. Attach the user to the request and continue to the controller
  req.user = user;
  next();
};

module.exports = { protect };