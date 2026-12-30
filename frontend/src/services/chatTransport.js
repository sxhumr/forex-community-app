import { io } from "socket.io-client";
import { SOCKET_URL } from "./config";

/**
 * The only file that knows about Socket.IO. To change transport, return the
 * same ChatTransport shape from here.
 *
 * @typedef {"connecting" | "connected" | "reconnecting" | "rejected"} ChatStatus
 *
 * @typedef {object} ChatHandlers
 * @property {(status: ChatStatus) => void} onStatus
 * @property {(message: object) => void} onMessage  Raw API message
 * @property {(event: { id: string, room: string }) => void} onDelete
 *
 * @typedef {{ saved: object } | { status: number, error: string }} SendReply
 *   The raw saved message, or an HTTP-style status and a reason to show
 *
 * @typedef {object} ChatTransport
 * @property {(message: { room: string, text: string }, onReply: (reply: SendReply) => void) => void} send
 *   `onReply` isn't called if the connection drops first
 * @property {(id: string) => void} remove
 * @property {() => void} reconnect
 * @property {() => void} close
 */

const RETRY_MS = 3000;

/**
 * @param {string} token
 * @param {ChatHandlers} handlers
 * @returns {ChatTransport}
 */
export function createChatTransport(token, { onStatus, onMessage, onDelete }) {
  const socket = io(SOCKET_URL, {
    auth: { token },
    transports: ["websocket"], // Vercel doesn't support Socket.IO's long-polling
  });

  let retryTimer;

  socket.on("connect", () => onStatus("connected"));

  // Vercel closes sockets at the function's maximum duration, so drops are normal
  socket.on("disconnect", (reason) => {
    if (reason === "io client disconnect") return;
    onStatus("reconnecting");
    if (reason === "io server disconnect") socket.connect(); // Not retried automatically
  });

  // `active` is false when the server refused the connection. Socket.IO doesn't
  // retry that, but the server says when it was only a temporary problem.
  socket.on("connect_error", (error) => {
    const canRetry = Boolean(error.data?.canRetry);
    onStatus(socket.active || canRetry ? "reconnecting" : "rejected");
    if (canRetry) retryTimer = setTimeout(() => socket.connect(), RETRY_MS * (1 + Math.random()));
  });

  socket.on("newMessage", onMessage);
  socket.on("messageDeleted", ({ _id, room }) => onDelete({ id: _id, room }));

  return {
    send: (message, onReply) => socket.emit("sendMessage", message, onReply),
    remove: (id) => socket.emit("deleteMessage", { id }),
    reconnect() {
      onStatus("connecting");
      socket.connect();
    },
    close() {
      clearTimeout(retryTimer);
      socket.off();
      socket.disconnect();
    },
  };
}
