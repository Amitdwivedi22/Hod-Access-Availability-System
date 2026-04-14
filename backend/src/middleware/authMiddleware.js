import jwt from "jsonwebtoken";
import User from "../models/User.js";
import asyncHandler from "../utils/asyncHandler.js";

const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization;
  const bearerToken = authHeader && authHeader.startsWith("Bearer ") ? authHeader.split(" ")[1] : null;
  const token = req.cookies?.token || bearerToken;

  if (!token) {
    const error = new Error("Authorization token is missing or malformed");
    error.statusCode = 401;
    throw error;
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.userId);

    if (!user) {
      const error = new Error("User associated with this token no longer exists");
      error.statusCode = 401;
      throw error;
    }

    req.user = user;
    req.token = token;
    next();
  } catch (error) {
    error.statusCode = 401;
    error.message = error.name === "JsonWebTokenError" || error.name === "TokenExpiredError"
      ? "Invalid or expired token"
      : error.message;
    throw error;
  }
});

const authorize = (...allowedRoles) => (req, _res, next) => {
  if (!req.user) {
    const error = new Error("Authentication is required before role verification");
    error.statusCode = 401;
    return next(error);
  }

  if (!allowedRoles.includes(req.user.role)) {
    const error = new Error(`Access denied for role: ${req.user.role}`);
    error.statusCode = 403;
    return next(error);
  }

  next();
};

export { protect, authorize };
