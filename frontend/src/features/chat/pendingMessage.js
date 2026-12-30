const CONFIRM_TIMEOUT_MS = 10_000;

export const UNCONFIRMED =
  "Couldn't confirm that your message was sent. Check the chat before sending it again.";

/**
 * Tracks messages from sending until we know what happened to them. The API's
 * reply settles one. If the connection drops first, the message arriving live or
 * in fetched history settles it instead.
 */
export function createPendingMessages(userId, timeoutMs = CONFIRM_TIMEOUT_MS) {
  const entries = new Set();
  const usedIds = new Set(); // Each saved message confirms one sent message

  return {
    /**
     * @param {{ room: string, text: string, knownIds: Set<string> | null }} message
     *   `knownIds`: messages already in the room, or null if the room hadn't loaded.
     *   History can't confirm a message without it, as an older one may look the same
     * @returns {{ result: Promise<string | null>, confirm: (id: string) => void, refuse: (reason: string) => void }}
     *   `result` resolves to null once sent, otherwise to what to tell the user
     */
    add(message) {
      let resolve;
      const result = new Promise((resolver) => (resolve = resolver));
      const settle = (problem) => {
        clearTimeout(timer);
        entries.delete(entry);
        resolve(problem);
      };
      const confirm = (id) => {
        usedIds.add(id);
        settle(null);
      };
      const entry = { ...message, confirm };
      const timer = setTimeout(() => settle(UNCONFIRMED), timeoutMs);
      entries.add(entry);
      return { result, confirm, refuse: settle };
    },

    /** @param {import("./message").ChatMessage} message  Any message that arrives */
    received({ id, authorId, room, text }, { isHistory = false } = {}) {
      if (authorId !== userId || usedIds.has(id)) return;
      for (const entry of entries) {
        if (entry.room !== room || entry.text !== text) continue;
        if (isHistory && (!entry.knownIds || entry.knownIds.has(id))) continue;
        entry.confirm(id);
        return;
      }
    },
  };
}
