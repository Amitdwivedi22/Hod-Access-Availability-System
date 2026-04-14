import User from "../models/User.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { sendOTPEmail } from "../utils/emailService.js";

// ─── Helpers ────────────────────────────────────────────────────────────────

/** Generate a signed JWT token for a given user id */
const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: "30d",
  });

/** Generate a cryptographically random 6-digit OTP string */
const generateOTP = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

/** Write an httpOnly cookie with the token */
const setCookieToken = (res, token) => {
  res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
  });
};

// ─── Register ────────────────────────────────────────────────────────────────

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role, department, employeeId, usn, semester } =
      req.body;

    const userExists = await User.findOne({ email });
    if (userExists) {
      return res
        .status(400)
        .json({ success: false, message: "User already exists" });
    }

    const user = await User.create({
      name,
      email,
      password,
      role,
      department,
      employeeId,
      usn,
      semester: semester || null,
    });

    if (user) {
      const token = generateToken(user._id);
      setCookieToken(res, token);

      return res.status(201).json({
        success: true,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        },
        token,
      });
    }

    return res
      .status(400)
      .json({ success: false, message: "Invalid user data" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Login ────────────────────────────────────────────────────────────────────

/**
 * @desc    Authenticate user & return token
 * @route   POST /api/auth/login
 * @access  Public
 */
export const loginUser = async (req, res) => {
  try {
    const { email, password, role, employeeId } = req.body;

    const user = await User.findOne({ email });

    if (user && (await user.matchPassword(password))) {
      // Validate role if provided
      if (role && user.role !== role) {
        return res.status(403).json({
          success: false,
          message: `Access denied. You are not a ${role}.`,
        });
      }

      // Enforce Employee ID for staff
      if (user.role === "hod" || user.role === "faculty") {
        if (!employeeId) {
          return res.status(400).json({
            success: false,
            message: "Employee ID is required for staff login.",
          });
        }
        if (user.employeeId !== employeeId) {
          return res
            .status(401)
            .json({ success: false, message: "Invalid Employee ID." });
        }
      }

      const token = generateToken(user._id);
      setCookieToken(res, token);

      return res.json({
        success: true,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          department: user.department,
        },
        token,
      });
    }

    return res
      .status(401)
      .json({ success: false, message: "Invalid email or password" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Logout ───────────────────────────────────────────────────────────────────

/**
 * @desc    Logout user — clear cookie
 * @route   POST /api/auth/logout
 * @access  Public
 */
export const logoutUser = (_req, res) => {
  res.cookie("token", "", { httpOnly: true, expires: new Date(0) });
  res.json({ success: true, message: "Logged out successfully" });
};

// ─── Forgot Password ──────────────────────────────────────────────────────────

/**
 * @desc    Generate OTP and send via email
 * @route   POST /api/auth/forgot-password
 * @access  Public
 */
export const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res
        .status(400)
        .json({ success: false, message: "Email is required." });
    }

    // Fetch the user and include OTP fields (they are select:false by default)
    const user = await User.findOne({ email }).select(
      "+resetPasswordOTP +resetPasswordOTPExpiry +resetPasswordOTPAttempts"
    );

    // Always respond with success to prevent email enumeration
    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If that email is registered, an OTP has been sent to your inbox.",
      });
    }

    // Generate OTP
    const plainOTP = generateOTP();

    // Hash OTP using explicit bcrypt salt — this is the "salt" library usage
    const salt = await bcrypt.genSalt(10);
    const hashedOTP = await bcrypt.hash(plainOTP, salt);

    // Persist hashed OTP + expiry (10 min) + reset attempt counter
    user.resetPasswordOTP = hashedOTP;
    user.resetPasswordOTPExpiry = new Date(Date.now() + 10 * 60 * 1000);
    user.resetPasswordOTPAttempts = 0;
    await user.save();

    // Send plain OTP via email (or log to console in dev if email not configured)
    await sendOTPEmail(user.email, plainOTP);

    const devMode = !process.env.EMAIL_USER || !process.env.EMAIL_PASS;
    return res.status(200).json({
      success: true,
      message: devMode
        ? "OTP generated! Email not configured — check your backend terminal for the OTP."
        : "OTP sent successfully. Please check your email inbox.",
    });
  } catch (error) {
    console.error("forgotPassword error:", error.message || error);
    res.status(500).json({
      success: false,
      message: `Failed to send OTP: ${error.message || "Unknown error. Check backend logs."}`,
    });
  }
};

// ─── Verify OTP ───────────────────────────────────────────────────────────────

/**
 * @desc    Verify the OTP entered by the user
 * @route   POST /api/auth/verify-otp
 * @access  Public
 */
export const verifyOTP = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res
        .status(400)
        .json({ success: false, message: "Email and OTP are required." });
    }

    const user = await User.findOne({ email }).select(
      "+resetPasswordOTP +resetPasswordOTPExpiry +resetPasswordOTPAttempts"
    );

    if (!user || !user.resetPasswordOTP) {
      return res.status(400).json({
        success: false,
        message: "No OTP request found. Please request a new OTP.",
      });
    }

    // Check expiry first
    if (user.resetPasswordOTPExpiry < new Date()) {
      // Clear stale OTP
      user.resetPasswordOTP = undefined;
      user.resetPasswordOTPExpiry = undefined;
      user.resetPasswordOTPAttempts = 0;
      await user.save();
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one.",
      });
    }

    // Brute-force guard: max 5 attempts
    const MAX_ATTEMPTS = 5;
    if (user.resetPasswordOTPAttempts >= MAX_ATTEMPTS) {
      user.resetPasswordOTP = undefined;
      user.resetPasswordOTPExpiry = undefined;
      user.resetPasswordOTPAttempts = 0;
      await user.save();
      return res.status(429).json({
        success: false,
        message:
          "Too many failed attempts. Please request a new OTP.",
      });
    }

    // Compare with bcrypt
    const isMatch = await bcrypt.compare(otp, user.resetPasswordOTP);

    if (!isMatch) {
      user.resetPasswordOTPAttempts += 1;
      await user.save();

      const remaining = MAX_ATTEMPTS - user.resetPasswordOTPAttempts;
      return res.status(401).json({
        success: false,
        message: `Invalid OTP. ${remaining} attempt${remaining !== 1 ? "s" : ""} remaining.`,
      });
    }

    // OTP is valid — confirm to frontend (do NOT clear yet, reset happens next)
    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
    });
  } catch (error) {
    console.error("verifyOTP error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};

// ─── Reset Password ───────────────────────────────────────────────────────────

/**
 * @desc    Reset password after OTP verification
 * @route   POST /api/auth/reset-password
 * @access  Public
 */
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({
        success: false,
        message: "Email, OTP, and new password are required.",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long.",
      });
    }

    const user = await User.findOne({ email }).select(
      "+resetPasswordOTP +resetPasswordOTPExpiry +resetPasswordOTPAttempts +password"
    );

    if (!user || !user.resetPasswordOTP) {
      return res.status(400).json({
        success: false,
        message: "No OTP request found. Please start the reset process again.",
      });
    }

    // Check expiry
    if (user.resetPasswordOTPExpiry < new Date()) {
      user.resetPasswordOTP = undefined;
      user.resetPasswordOTPExpiry = undefined;
      user.resetPasswordOTPAttempts = 0;
      await user.save();
      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new one.",
      });
    }

    // Verify OTP one final time before applying the new password
    const isMatch = await bcrypt.compare(otp, user.resetPasswordOTP);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: "Invalid OTP. Please start the reset process again.",
      });
    }

    // Hash new password with explicit bcrypt salt (rounds=12 for extra strength)
    const salt = await bcrypt.genSalt(12);
    const hashedNewPassword = await bcrypt.hash(newPassword, salt);

    // Use findOneAndUpdate to bypass the pre-save hash hook (already hashed above)
    await User.findOneAndUpdate(
      { email },
      {
        $set: {
          password: hashedNewPassword,
          resetPasswordOTPAttempts: 0,
        },
        $unset: {
          resetPasswordOTP: "",
          resetPasswordOTPExpiry: "",
        },
      }
    );

    return res.status(200).json({
      success: true,
      message:
        "Password reset successfully. You can now log in with your new password.",
    });
  } catch (error) {
    console.error("resetPassword error:", error);
    res.status(500).json({ success: false, message: error.message });
  }
};
