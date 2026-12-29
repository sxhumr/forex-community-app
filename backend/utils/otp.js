import crypto from "crypto";

// Email verification is off unless OTP_ENABLED=true
export const isOtpEnabled = () => process.env.OTP_ENABLED === "true";

export const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

export const hashOTP = (otp) => {
  return crypto.createHash("sha256").update(otp).digest("hex");
};
