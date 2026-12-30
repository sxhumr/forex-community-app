import "dotenv/config"; // Must stay first so other modules see the .env values
import express from "express";
import http from "http";
import mongoose from "mongoose";
import cors from "cors";
import { Server } from "socket.io";
import helmet from "helmet"; // Added for security
import compression from "compression"; // Added for performance
import adminRoutes from "./routes/adminRoutes.js";
import marketRoutes from "./routes/marketRoutes.js";
import authRoutes from "./routes/authRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import { setupSocket } from "./socket/socket.js";

const MAX_REQUEST_BYTES = 100_000; // Plenty for the longest message or form

const app = express();
const server = http.createServer(app);

// Vercel puts the visitor's address in X-Forwarded-For. Elsewhere anyone could fake it.
if (process.env.VERCEL) app.set("trust proxy", 1);

// Treats objects inside a query as values, so a request can't add query operators
mongoose.set("sanitizeFilter", true);

// 1. Security & Performance Middleware
app.use(helmet()); // Protects against common web vulnerabilities
app.use(compression()); // Compresses responses, significantly improving speed

const configuredOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = [
  "http://localhost:5173",
  "https://forex-community-app.vercel.app",
  ...configuredOrigins,
];

const corsOrigin = (origin, callback) => {
  if (!origin) return callback(null, true);
  if (allowedOrigins.includes(origin)) return callback(null, true);
  return callback(new Error("Not allowed by CORS"));
};

app.use(cors({ origin: corsOrigin, credentials: true }));

// 2. Optimized Body Parsers
app.use(express.json({ limit: MAX_REQUEST_BYTES }));

app.use("/api/auth", authRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/market", marketRoutes);
app.use("/api/admin", adminRoutes);

app.get("/", (req, res) => {
  res.send("Forex backend running 🚀");
});

const io = new Server(server, {
  cors: {
    origin: corsOrigin,
    methods: ["GET", "POST"],
    credentials: true,
  },
  transports: ["websocket", "polling"],
  maxHttpBufferSize: MAX_REQUEST_BYTES,
});

setupSocket(io);

// 3. Optimized Database Connection
mongoose
  .connect(process.env.MONGO_URI, {
    maxPoolSize: 50, // Increases concurrent connections, crucial for chat apps
    serverSelectionTimeoutMS: 5000,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => {
    console.error("❌ MongoDB connection error:", err);
    process.exit(1);
  });

// On Vercel the platform serves the exported server, so it must not listen itself:
// listening there breaks WebSocket upgrades.
if (!process.env.VERCEL) {
  const PORT = process.env.PORT || 5000;
  server.listen(PORT, () => {
    console.log(`🚀 Server running on port ${PORT}`);
  });
}

export default server;
