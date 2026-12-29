import { useCallback, useEffect, useReducer, useRef, useState } from "react";
import { createChatTransport } from "../../services/chatTransport";
import { fetchMessages } from "./chatApi";
import { toChatMessage } from "./message";
import { initialState, messageReducer, selectRoom } from "./messageStore";

/**
 * Everything the chat UI needs for one room. History comes from the REST API
 * and live changes from the transport. History is fetched again after every
 * connection, which recovers messages missed while offline. Locked rooms load nothing.
 */
export function useChat(token, room, { isLocked }) {
  const [state, dispatch] = useReducer(messageReducer, initialState);
  const [status, setStatus] = useState("connecting");
  const [refreshKey, setRefreshKey] = useState(0);
  const transportRef = useRef(null);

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
      },
      onDelete: (event) => dispatch({ type: "deleted", ...event }),
    });
    transportRef.current = transport;
    return () => transport.close();
  }, [token, refresh]);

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
    sendMessage: (text) => transportRef.current.send({ room, text, mediaUrl: null }),
    deleteMessage: (id) => transportRef.current.remove(id),
  };
}
