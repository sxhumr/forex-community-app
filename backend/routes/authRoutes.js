import express from "express";
import {
  register,
  verifyOtp,
  login,
  getMe,
} from "../controllers/authController.js";
import { loadAccount } from "../middleware/accountMiddleware.js";
import { protectRoute } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/verify-otp", verifyOtp);
router.post("/login", login);
router.get("/me", protectRoute, loadAccount, getMe);

export default router;
