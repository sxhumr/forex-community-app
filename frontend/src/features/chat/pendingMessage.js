const CONFIRM_TIMEOUT_MS = 10_000;

/**
 * The server sends no receipt for a message, so this waits for it to come back
 * as a live update. One message at a time.
 */
export function createPendingMessage(userId, timeoutMs = CONFIRM_TIMEOUT_MS) {
  let current = null;

  const settle = (wasSent) => {
    if (!current) return;
    clearTimeout(current.timer);
    current.resolve(wasSent);
    current = null;
  };

  return {
    /** @returns {Promise<boolean>} false when it couldn't be confirmed in time */
    wait: ({ room, text }) =>
      new Promise((resolve) => {
        settle(false);
        current = { room, text, resolve, timer: setTimeout(() => settle(false), timeoutMs) };
      }),
    /** @param {import("./message").ChatMessage} message  Any message that arrives */
    received({ authorId, room, text }) {
      if (current && authorId === userId && room === current.room && text === current.text) {
        settle(true);
      }
    },
  };
}
