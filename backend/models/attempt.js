import mongoose from "mongoose";

/** Counts attempts such as logins. MongoDB deletes each one after it expires. */
const attemptSchema = new mongoose.Schema(
  {
    _id: String, // Hashed, so no email or IP address is stored
    count: Number,
    expiresAt: { type: Date, index: { expireAfterSeconds: 0 } },
  },
  { versionKey: false }
);

export default mongoose.model("Attempt", attemptSchema);
