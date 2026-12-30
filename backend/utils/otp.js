// Email verification is off unless OTP_ENABLED=true
export const isOtpEnabled = () => process.env.OTP_ENABLED === "true";
