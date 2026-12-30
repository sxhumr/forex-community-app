/**
 * @typedef {object} Attachment
 * @property {"image" | "pdf" | "file"} kind
 * @property {string} name
 * @property {string} [url]     Public or blob URL
 * @property {string} [fileId]  Protected file, opened through contentAccess
 *
 * @typedef {object} ChatMessage
 * @property {string} id
 * @property {string} room
 * @property {string} authorId
 * @property {string} authorName
 * @property {string} text
 * @property {string} createdAt  ISO 8601
 * @property {Attachment | null} attachment
 * @property {boolean} [isMock]
 */

/** The API refuses anything longer. See its utils/validate.js. */
export const MAX_MESSAGE_LENGTH = 4000;

const IMAGE = /\.(png|jpe?g|gif|webp|avif)$/i;
const PDF = /\.pdf$/i;

/** @returns {Attachment | null} */
export function attachmentFromUrl(mediaUrl) {
  if (!mediaUrl) return null;
  let url;
  try {
    url = new URL(mediaUrl);
  } catch {
    return null;
  }
  // Users supply this value, so never render javascript: or data: links
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;

  const file = url.pathname.split("/").pop();
  let name = file;
  try {
    name = decodeURIComponent(file);
  } catch {
    // Keep the encoded name
  }
  const kind = IMAGE.test(file) ? "image" : PDF.test(file) ? "pdf" : "file";
  return { kind, name: name || url.hostname, url: url.href };
}

/** Converts an API message to a ChatMessage. */
export const toChatMessage = (raw) => ({
  id: raw._id,
  room: raw.room,
  authorId: raw.user,
  authorName: raw.username,
  text: raw.text,
  createdAt: raw.createdAt,
  attachment: attachmentFromUrl(raw.mediaUrl),
});
