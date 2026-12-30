import express from "express";
import Message from "../models/message.js";
import { protectRoute } from "../middleware/authMiddleware.js"; 
import { loadAccount } from "../middleware/accountMiddleware.js";
import { canRead, isRoom } from "../utils/rooms.js";

const router = express.Router();

const MAX_MESSAGES = 50; // Also HISTORY_LIMIT in the front end's chat/messageStore.js

// Added 'protectRoute' to ensure only logged-in users fetch messages
router.get("/", protectRoute, loadAccount, async (req, res) => {
  try {
    const room = req.query.room;
    const requested = Number.parseInt(req.query.limit, 10);
    const limit = requested > 0 ? Math.min(requested, MAX_MESSAGES) : MAX_MESSAGES;

    const safeRoom = isRoom(room) ? room : "general-chat";
    if (!canRead(req.account, safeRoom)) {
      return res.status(403).json({ message: "This channel is for paid members" });
    }

    console.log(`📥 Fetching last ${limit} messages for: ${safeRoom}`);

    // OPTIMIZATIONS:
    // 1. .sort({ createdAt: -1 }) -> Gets newest messages first
    // 2. .limit(limit) -> Only pulls the last 50 (Crucial for speed)
    // 3. .lean() -> Skips Mongoose document overhead (Faster JSON serialization)
    const messages = await Message.find({ room: safeRoom })
      .sort({ createdAt: -1 })
      .limit(limit)
      .lean(); 

    // Reverse them back to chronological order for the UI
    res.json(messages.reverse());
  } catch (err) {
    console.error("Fetch error:", err);
    res.status(500).json({ message: "Failed to fetch messages" });
  }
});

export default router;
