import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from "react";
import { createChatTransport } from "../../services/chatTransport";
import { fetchMessages } from "./chatApi";
import { toChatMessage } from "./message";
import { createPendingMessage } from "./pendingMessage";
import { initialState, messageReducer, selectRoom } from "./messageStore";

/**
 * Everything the chat UI needs for one room. History comes from the REST API
 * and live changes from the transport. History is fetched again after every
 * connection, which recovers messages missed while offline. Locked rooms load nothing.
 */
export function useChat({ token, userId }, room, { isLocked }) {
  const [state, dispatch] = useReducer(messageReducer, initialState);
  const [status, setStatus] = useState("connecting");
  const [refreshKey, setRefreshKey] = useState(0);
  const transportRef = useRef(null);
  const pending = useMemo(() => createPendingMessage(userId), [userId]);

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
      .then((messages) => dispatch({ type: "loaded", room, messages }))
      .catch(() => {
        if (!controller.signal.aborted) dispatch({ type: "failed", room });
      });
    return () => controller.abort();
  }, [room, refreshKey, isLocked]);

  const { messages, status: loadStatus } = selectRoom(state, room);

  return {
    messages,
    /** "loading" | "ready" | "error" */
    loadStatus,
    /** @type {import("../../services/chatTransport").ChatStatus} */
    status,
    refresh,
    reconnect: () => transportRef.current.reconnect(),
    /** Resolves to whether the message was confirmed. */
    sendMessage(text) {
      const confirmed = pending.wait({ room, text });
      transportRef.current.send({ room, text, mediaUrl: null });
      return confirmed;
    },
    deleteMessage: (id) => transportRef.current.remove(id),
  };
}
