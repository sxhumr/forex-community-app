import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import crypto from "crypto"; // Use crypto instead of Math.random()
import User from "../models/user.js";
import { LIMITS, takeAttempt } from "../utils/attempts.js";
import { sendOtp } from "../utils/sendOTP.js";
import { isOtpEnabled } from "../utils/otp.js";
import { hasPaidAccess, isAdmin } from "../utils/rooms.js";
import { registrationError, textFields } from "../utils/validate.js";

const DUPLICATE_KEY = 11000;

// Helper to generate secure 6-digit OTP
const generateOtp = () => crypto.randomInt(100000, 999999).toString();

const tooManyAttempts = (res, action) => {
  const seconds = LIMITS[action].windowMs / 1000;
  return res
    .set("Retry-After", String(seconds))
    .status(429)
    .json({ message: `Too many attempts. Try again in ${seconds / 60} minutes.` });
};

export const register = async (req, res) => {
  try {
    const { password, ...fields } = textFields(req.body, ["username", "email", "password"]);
    const username = fields.username.trim();
    const email = fields.email.trim().toLowerCase();
    const problem = registrationError({ username, email, password });
    if (problem) return res.status(400).json({ message: problem });

    const attempt = await takeAttempt("register", { ip: req.ip });
    if (!attempt.isAllowed) return tooManyAttempts(res, "register");

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);

    if (!isOtpEnabled()) {
      await User.create({ username, email, password: hashedPassword, isVerified: true });
      return res.status(201).json({ message: "Account created", requiresOtp: false });
    }

    const otp = generateOtp(); // Secure generation
    const hashedOtp = await bcrypt.hash(otp, 10);

    await User.create({
      username,
      email,
      password: hashedPassword,
      otpHash: hashedOtp,
      otpExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      isVerified: false,
    });

    await sendOtp(email, otp);
    return res.status(201).json({ message: "OTP sent to email", requiresOtp: true });
  } catch (err) {
    // Two sign-ups at once can both pass the check above
    if (err.code === DUPLICATE_KEY) return res.status(400).json({ message: "User already exists" });
    console.error("REGISTER ERROR:", err);
    return res.status(500).json({ message: "Registration failed" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { otp, ...fields } = textFields(req.body, ["email", "otp"]);
    const email = fields.email.trim().toLowerCase();
    const attempt = await takeAttempt("verifyOtp", { ip: req.ip, account: email });
    if (!attempt.isAllowed) return tooManyAttempts(res, "verifyOtp");

    const user = await User.findOne({ email });

    if (!user || !user.otpHash) return res.status(400).json({ message: "Invalid request" });
    if (user.otpExpiresAt < Date.now()) return res.status(400).json({ message: "OTP expired" });

    const isValid = await bcrypt.compare(otp, user.otpHash);
    if (!isValid) return res.status(400).json({ message: "Invalid OTP" });

    user.isVerified = true;
    user.otpHash = undefined;
    user.otpExpiresAt = undefined;
    await user.save();
    await attempt.forgive();

    return res.json({ message: "OTP verified successfully" });
  } catch (err) {
    console.error("VERIFY OTP ERROR:", err);
    return res.status(500).json({ message: "OTP verification failed" });
  }
};

export const login = async (req, res) => {
  try {
    const { password, ...fields } = textFields(req.body, ["email", "password"]);
    const email = fields.email.trim().toLowerCase();
    const attempt = await takeAttempt("login", { ip: req.ip, account: email });
    if (!attempt.isAllowed) return tooManyAttempts(res, "login");

    const user = await User.findOne({ email });

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(400).json({ message: "Invalid credentials" });
    }
    await attempt.forgive();

    if (isOtpEnabled() && !user.isVerified) return res.status(403).json({ message: "Please verify your account" });

    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    // Optimized: Return user profile + token in one go
    return res.json({ 
      token, 
      user: { 
        username: user.username, 
        role: user.role 
      } 
    });
  } catch (err) {
    console.error("LOGIN ERROR:", err);
    return res.status(500).json({ message: "Login failed" });
  }
};

/** The current account, read from the database so new access shows straight away. */
export const getMe = (req, res) => {
  const { username, paidUntil } = req.account;
  res.json({
    username,
    isAdmin: isAdmin(req.account),
    hasPaidAccess: hasPaidAccess(req.account),
    paidUntil: paidUntil ?? null,
  });
};
