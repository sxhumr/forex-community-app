import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { createChatTransport } from "../../services/chatTransport";
import { fetchMessages } from "./chatApi";
import { toChatMessage } from "./message";
import { createPendingMessages } from "./pendingMessage";
import { initialState, messageReducer, selectRoom } from "./messageStore";

/**
 * Everything the chat UI needs for one room. History comes from the REST API
 * and live changes from the transport. History is fetched again after every
 * connection, which recovers messages missed while offline. Locked rooms load nothing.
 * `onRefused` must be stable. It runs when the API says the user has no access.
 */
export function useChat({ token, userId }, room, { isLocked, onRefused }) {
  const [state, dispatch] = useReducer(messageReducer, initialState);
  const [status, setStatus] = useState("connecting");
  const [refreshKey, setRefreshKey] = useState(0);
  const transportRef = useRef(null);
  const pending = useMemo(() => createPendingMessages(userId), [userId]);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    const transport = createChatTransport(token, {
      onStatus(next) {
        setStatus(next);
        if (next === "connected") refresh();
      },
      onMessage(raw) {
        const message = toChatMessage(raw);
        dispatch({ type: "received", room: message.room, message });
        pending.received(message);
      },
      onDelete: (event) => dispatch({ type: "deleted", ...event }),
    });
    transportRef.current = transport;
    return () => transport.close();
  }, [token, refresh, pending]);

  useEffect(() => {
    if (isLocked) return;
    const controller = new AbortController();
    dispatch({ type: "load", room });
    fetchMessages(room, controller.signal)
      .then((messages) => {
        dispatch({ type: "loaded", room, messages });
        messages.forEach((message) => pending.received(message, { isHistory: true }));
      })
      .catch((error) => {
        if (controller.signal.aborted) return;
        const isRefused = error.response?.status === 403;
        dispatch({ type: isRefused ? "refused" : "failed", room });
        if (isRefused) onRefused();
      });
    return () => controller.abort();
  }, [room, refreshKey, isLocked, onRefused, pending]);

  const { messages, status: loadStatus, isStale } = selectRoom(state, room);

  return {
    messages,
    /** @type {import("./messageStore").Room["status"]} */
    loadStatus,
    isStale,
    /** @type {import("../../services/chatTransport").ChatStatus} */
    status,
    refresh,
    reconnect: () => transportRef.current.reconnect(),
    /** Resolves to null once sent, otherwise to what to tell the user. */
    sendMessage(text) {
      const isUpToDate = loadStatus === "ready" && !isStale;
      const knownIds = isUpToDate ? new Set(messages.map(({ id }) => id)) : null;
      const { result, confirm, refuse } = pending.add({ room, text, knownIds });
      transportRef.current.send({ room, text }, ({ saved, status, error }) => {
        if (saved) {
          dispatch({ type: "received", room, message: toChatMessage(saved) });
          confirm(saved._id);
          return;
        }
        refuse(error);
        if (status === 403) onRefused();
      });
      return result;
    },
    deleteMessage: (id) => transportRef.current.remove(id),
  };
}
