/**
 * Checks for anything a client sends. Express and Socket.IO both pass on
 * whatever JSON they receive, so fields can be missing, objects or arrays.
 */
export const MAX_MESSAGE_LENGTH = 4000; // Also in the front end's chat/message.js
export const MIN_PASSWORD_LENGTH = 8; // Also in the front end's auth/RegisterPage.jsx
const MAX_USERNAME_LENGTH = 50;
const MAX_EMAIL_LENGTH = 254;

const EMAIL = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

const text = (value) => (typeof value === "string" ? value : "");

/** The named fields as text. Anything missing or not text becomes "". */
export const textFields = (body, names) =>
  Object.fromEntries(names.map((name) => [name, text(body?.[name])]));

/** @returns {string | null} What to tell the user, or null when it's fine */
export function registrationError({ username, email, password }) {
  if (!username || !email || !password) return "All fields are required";
  if (username.length > MAX_USERNAME_LENGTH) {
    return `Username can't be longer than ${MAX_USERNAME_LENGTH} characters`;
  }
  if (email.length > MAX_EMAIL_LENGTH || !EMAIL.test(email)) return "Enter a valid email address";
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return null;
}

/**
 * An end date as the API sent it: ISO text, or null for none.
 * @returns {Date | null | undefined} undefined when it isn't valid
 */
export function parseEndDate(value) {
  if (value === null) return null;
  const date = new Date(text(value));
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/**
 * Media links are refused until the API can store uploads. An outside link
 * would load from a server we don't control.
 * @returns {{ room: string, text: string } | null} null when it can't be sent
 */
export function parseMessage(payload) {
  const message = textFields(payload, ["room", "text"]);
  message.text = message.text.trim();
  if (payload?.mediaUrl || !message.text || message.text.length > MAX_MESSAGE_LENGTH) return null;
  return message;
}
