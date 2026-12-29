import { createContext, useContext } from "react";

const TOKEN_KEY = "token";
const USER_KEY = "user";
const OTP_EMAIL_KEY = "otpEmail";

/**
 * @typedef {object} Session
 * @property {string} token
 * @property {string} userId
 * @property {string} username
 * @property {"user" | "admin"} role
 */

export const SessionContext = createContext(null);

/** @returns {{ session: Session, signOut: () => void }} */
export const useSession = () => useContext(SessionContext);

export const readToken = () => localStorage.getItem(TOKEN_KEY);

function decodePayload(token) {
  const base64 = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(base64), (char) => char.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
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
    return { token, userId, username, role };
  } catch {
    return null;
  }
}

export function saveSession({ token, user }) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

export const readOtpEmail = () => localStorage.getItem(OTP_EMAIL_KEY);
export const saveOtpEmail = (email) => localStorage.setItem(OTP_EMAIL_KEY, email);
export const clearOtpEmail = () => localStorage.removeItem(OTP_EMAIL_KEY);
