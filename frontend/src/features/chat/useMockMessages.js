import { useEffect, useState } from "react";
import { MOCKS_ENABLED } from "../../services/config";

/**
 * MOCK: sample attachments, plus files "sent" from the composer. They live in
 * memory, only this user sees them, and they never reach the API.
 * Replace once the API can store uploads. See docs/content-protection.md.
 */
export function useMockMessages(session, room) {
  const [messages, setMessages] = useState([]);

  useEffect(() => {
    if (!MOCKS_ENABLED) return;
    let active = true;
    import("../../mocks/messages").then((mocks) => {
      if (active) setMessages((current) => [...mocks.MOCK_MESSAGES, ...current]);
    });
    return () => {
      active = false;
      setMessages([]);
    };
  }, []);

  const attach = (file) =>
    setMessages((current) => [
      ...current,
      {
        id: `mock-${crypto.randomUUID()}`,
        room,
        authorId: session.userId,
        authorName: session.username,
        text: "",
        createdAt: new Date().toISOString(),
        attachment: {
          kind: file.type === "application/pdf" ? "pdf" : "image",
          name: file.name,
          url: URL.createObjectURL(file),
        },
        isMock: true,
      },
    ]);

  return {
    mockMessages: messages.filter((message) => message.room === room),
    attachMock: MOCKS_ENABLED ? attach : undefined,
    removeMock: (id) => setMessages((current) => current.filter((message) => message.id !== id)),
  };
}
