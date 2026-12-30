import { createContext, useContext } from "react";
import { readToken, readUser } from "../../services/tokenStore";

const OTP_EMAIL_KEY = "otpEmail";

/**
 * @typedef {object} Session
 * @property {string} token
 * @property {string} userId
 * @property {string} username
 * @property {"user" | "admin"} role
 * @property {string} [email]  What was typed at login. The API doesn't return it
 */

export const SessionContext = createContext(null);

/** @returns {{ session: Session, signOut: () => void }} */
export const useSession = () => useContext(SessionContext);

function decodePayload(token) {
  const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

/** The email saved at login, if it belongs to this account. */
function readEmail(username) {
  const user = readUser();
  return user?.username === username ? user.email : undefined;
}

/**
 * Reads the stored session. This only decides what to show: the API verifies
 * the token on every request.
 * @returns {Session | null}
 */
export function readSession() {
  const token = readToken();
  if (!token) return null;
  try {
    const { userId, username, role, exp } = decodePayload(token);
    if (exp && exp * 1000 <= Date.now()) return null;
    return { token, userId, username, role, email: readEmail(username) };
  } catch {
    return null;
  }
}

export const readOtpEmail = () => localStorage.getItem(OTP_EMAIL_KEY);
export const saveOtpEmail = (email) => localStorage.setItem(OTP_EMAIL_KEY, email);
export const clearOtpEmail = () => localStorage.removeItem(OTP_EMAIL_KEY);
