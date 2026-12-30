import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/user.js";
import Message from "../models/message.js";
import { isOtpEnabled } from "../utils/otp.js";
import { createRateLimit } from "../utils/rateLimit.js";
import { ROOM_IDS, canPost, canRead } from "../utils/rooms.js";
import { parseMessage, textFields } from "../utils/validate.js";

// How often an open connection checks whether its user's access has changed.
// The front end's MembersLayout.jsx tells admins it can take this long.
const RECHECK_MS = 5 * 60_000;

// Per user, across all their connections to this copy of the API
const CHAT_LIMIT = { max: 10, windowMs: 10_000 };

/** Mirrors HTTP: `status` is for code, `error` is shown to the user. */
const REFUSALS = {
  invalid: { status: 400, error: "This message can't be sent. Messages can have up to 4,000 characters." },
  noAccess: { status: 403, error: "You don't have access to post in this channel." },
  tooFast: { status: 429, error: "You're sending messages too quickly. Wait a few seconds, then try again." },
  failed: { status: 500, error: "Couldn't send your message. Try again." },
};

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
  const sendLimit = createRateLimit(CHAT_LIMIT);
  const deleteLimit = createRateLimit(CHAT_LIMIT);

  /* =========================
     🔐 AUTH MIDDLEWARE
  ========================== */
  io.use(async (socket, next) => {
    let userId;
    try {
      ({ userId } = jwt.verify(socket.handshake.auth?.token, process.env.JWT_SECRET));
    } catch {
      return next(new Error("Authentication failed"));
    }

    try {
      const user = await findAccount(userId);

      if (!user || (isOtpEnabled() && !user.isVerified)) return next(new Error("User unauthorized"));

      socket.user = user;
      next();
    } catch (err) {
      console.error("❌ Socket sign-in error:", err.message);
      // Not the user's fault, so the client keeps trying
      const error = new Error("Temporarily unavailable");
      error.data = { canRetry: true };
      next(error);
    }
  });

  /* =========================
     🔌 CONNECTION
  ========================== */
  io.on("connection", (socket) => {
    const userId = socket.user._id.toString();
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

    /* 📩 SEND MESSAGE: replies with { saved } or { status, error } */
    socket.on("sendMessage", async (payload, callback) => {
      const reply = typeof callback === "function" ? callback : () => {};
      try {
        const message = parseMessage(payload);
        if (!message) return reply(REFUSALS.invalid);
        if (!sendLimit.take(userId)) return reply(REFUSALS.tooFast);

        const account = await findAccount(socket.user._id);
        if (!account || !canPost(account, message.room)) return reply(REFUSALS.noAccess);

        const saved = await Message.create({
          ...message,
          username: socket.user.username,
          user: socket.user._id,
        });

        io.to(message.room).emit("newMessage", saved);
        reply({ saved });
      } catch (err) {
        console.error("❌ Send message error:", err.message);
        reply(REFUSALS.failed);
      }
    });

    /* 🗑 DELETE MESSAGE */
    socket.on("deleteMessage", async (payload) => {
      try {
        const { id } = textFields(payload, ["id"]);
        if (!mongoose.isValidObjectId(id) || !deleteLimit.take(userId)) return;

        const message = await Message.findById(id);
        if (!message || message.user?.toString() !== userId) return;

        await Message.findByIdAndDelete(id);
        
        // Notify only the room
        io.to(message.room).emit("messageDeleted", { _id: id, room: message.room });
      } catch (err) {
        console.error("❌ Delete error:", err.message);
      }
    });

    socket.on("disconnect", () => {
      clearInterval(recheck);
      sendLimit.prune();
      deleteLimit.prune();
      console.log(`🔴 ${socket.user.username} disconnected`);
    });
  });
};
