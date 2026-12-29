import User from "../models/user.js";
import { isAdmin } from "../utils/rooms.js";

/**
 * Loads the current user from the database into req.account. Use it after
 * protectRoute wherever access matters: tokens last 7 days, so theirs can be old.
 */
export const loadAccount = async (req, res, next) => {
  try {
    const account = await User.findById(req.user.userId)
      .select("username role paidUntil")
      .lean();
    if (!account) return res.status(401).json({ message: "Account not found" });
    req.account = account;
    next();
  } catch (err) {
    console.error("LOAD ACCOUNT ERROR:", err);
    res.status(500).json({ message: "Couldn't check your access" });
  }
};

export const requireAdmin = (req, res, next) =>
  isAdmin(req.account) ? next() : res.status(403).json({ message: "Admins only" });
