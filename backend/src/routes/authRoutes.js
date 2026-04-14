import express from "express";
import {
    registerUser,
    loginUser,
    logoutUser,
    forgotPassword,
    verifyOTP,
    resetPassword,
} from "../controllers/authController.js";
import {
    authLimiter,
    forgotPasswordLimiter,
    resetPasswordLimiter,
} from "../middleware/rateLimitMiddleware.js";

const router = express.Router();

// Login / Register / Logout
router.post("/register", registerUser);
router.post("/login", authLimiter, loginUser);
router.post("/logout", logoutUser);

// Password Reset Flow (each step has its own rate limiter)
router.post("/forgot-password", forgotPasswordLimiter, forgotPassword);
router.post("/verify-otp", forgotPasswordLimiter, verifyOTP);
router.post("/reset-password", resetPasswordLimiter, resetPassword);

export default router;
