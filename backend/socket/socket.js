import jwt from "jsonwebtoken";
import User from "../models/user.js";
import Message from "../models/message.js";
import { isOtpEnabled } from "../utils/otp.js";
import { ROOM_IDS, canPost, canRead } from "../utils/rooms.js";

// How often an open connection checks whether its user's access has changed
const RECHECK_MS = 5 * 60_000;

const findAccount = (id) =>
  User.findById(id).select("_id username role isVerified paidUntil").lean();

/** Joins the rooms this user can read, and leaves the ones they no longer can. */
function syncRooms(socket) {
  for (const room of ROOM_IDS) {
    if (canRead(socket.user, room)) socket.join(room);
    else socket.leave(room);
  }
}

export const setupSocket = (io, { recheckMs = RECHECK_MS } = {}) => {
  /* =========================
     🔐 AUTH MIDDLEWARE
  ========================== */
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (!token) return next(new Error("No token provided"));

      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await findAccount(decoded.userId);

      if (!user || (isOtpEnabled() && !user.isVerified)) return next(new Error("User unauthorized"));

      socket.user = user;
      next();
    } catch (err) {
      next(new Error("Authentication failed"));
    }
  });

  /* =========================
     🔌 CONNECTION
  ========================== */
  io.on("connection", (socket) => {
    console.log(`🟢 ${socket.user.username} connected`);

    // Live updates for every room this user can read, not only the open one
    syncRooms(socket);

    const recheck = setInterval(async () => {
      try {
        const account = await findAccount(socket.user._id);
        if (!account) return socket.disconnect(true);
        socket.user = account;
        syncRooms(socket);
      } catch (err) {
        console.error("❌ Access check error:", err.message);
      }
    }, recheckMs);

    /* 📩 SEND MESSAGE (URL ONLY) */
    socket.on("sendMessage", async ({ text, room, mediaUrl }) => {
      try {
        // Validate payload
        const account = await findAccount(socket.user._id);
        if (!account || !canPost(account, room)) return;
        const safeText = typeof text === "string" ? text.trim() : "";
        if (!safeText && !mediaUrl) return;

        const saved = await Message.create({
          text: safeText,
          room,
          username: socket.user.username,
          user: socket.user._id,
          mediaUrl: mediaUrl || null, // We save only the link!
        });

        // OPTIMIZED: Use 'to(room)' instead of 'emit' to all
        // Only users in the room receive the update
        io.to(room).emit("newMessage", saved);
        
      } catch (err) {
        console.error("❌ Send message error:", err.message);
      }
    });

    /* 🗑 DELETE MESSAGE */
    socket.on("deleteMessage", async ({ id }) => {
      try {
        const message = await Message.findById(id);
        if (!message || message.user.toString() !== socket.user._id.toString()) return;

        await Message.findByIdAndDelete(id);
        
        // Notify only the room
        io.to(message.room).emit("messageDeleted", { _id: id, room: message.room });
      } catch (err) {
        console.error("❌ Delete error:", err.message);
      }
    });

    socket.on("disconnect", () => {
      clearInterval(recheck);
      console.log(`🔴 ${socket.user.username} disconnected`);
    });
  });
};
