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
 * @typedef {object} ChatTransport
 * @property {(message: { room: string, text: string, mediaUrl: string | null }) => void} send
 * @property {(id: string) => void} remove
 * @property {() => void} reconnect
 * @property {() => void} close
 */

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

  socket.on("connect", () => onStatus("connected"));

  // Vercel closes sockets at the function's maximum duration, so drops are normal
  socket.on("disconnect", (reason) => {
    if (reason === "io client disconnect") return;
    onStatus("reconnecting");
    if (reason === "io server disconnect") socket.connect(); // Not retried automatically
  });

  // `active` is false when the server refused the connection, e.g. a bad token
  socket.on("connect_error", () => onStatus(socket.active ? "reconnecting" : "rejected"));

  socket.on("newMessage", onMessage);
  socket.on("messageDeleted", ({ _id, room }) => onDelete({ id: _id, room }));

  return {
    send: (message) => socket.emit("sendMessage", message),
    remove: (id) => socket.emit("deleteMessage", { id }),
    reconnect() {
      onStatus("connecting");
      socket.connect();
    },
    close() {
      socket.off();
      socket.disconnect();
    },
  };
}
