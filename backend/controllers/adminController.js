import mongoose from "mongoose";
import User from "../models/user.js";
import { GRANT_MONTHS, extendAccess } from "../utils/membership.js";

const PAGE_SIZE = 50;
const MEMBER_FIELDS = "username email role paidUntil";

const toMember = ({ _id, username, email, role, paidUntil }) => ({
  id: _id,
  username,
  email,
  role,
  paidUntil: paidUntil ?? null,
});

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** The first 50 matches by name. `total` says how many there are. */
export const listMembers = async (req, res) => {
  try {
    const search = typeof req.query.search === "string" ? req.query.search.trim().slice(0, 100) : "";
    const pattern = new RegExp(escapeRegex(search), "i");
    const filter = search ? { $or: [{ username: pattern }, { email: pattern }] } : {};

    const [members, total] = await Promise.all([
      User.find(filter).select(MEMBER_FIELDS).sort({ username: 1 }).limit(PAGE_SIZE).lean(),
      User.countDocuments(filter),
    ]);
    res.json({ members: members.map(toMember), total });
  } catch (err) {
    console.error("LIST MEMBERS ERROR:", err);
    res.status(500).json({ message: "Couldn't load members" });
  }
};

/** Body: { months: 0 | 1 | 3 | 12 } */
export const updateMember = async (req, res) => {
  try {
    const months = req.body?.months;
    if (!GRANT_MONTHS.includes(months)) {
      return res.status(400).json({ message: `months must be one of ${GRANT_MONTHS.join(", ")}` });
    }
    const user = mongoose.isValidObjectId(req.params.id)
      ? await User.findById(req.params.id).select(MEMBER_FIELDS)
      : null;
    if (!user) return res.status(404).json({ message: "Member not found" });

    user.paidUntil = extendAccess(user.paidUntil, months);
    await user.save();
    console.log(`Access for user ${user._id} set by admin ${req.account._id}: ${months} months`);
    res.json(toMember(user));
  } catch (err) {
    console.error("UPDATE MEMBER ERROR:", err);
    res.status(500).json({ message: "Couldn't update this member" });
  }
};
