import { useCallback, useState } from "react";

/**
 * @typedef {object} Draft
 * @property {string} text
 * @property {string | null} problem  Why the last message wasn't sent
 */
const EMPTY = { text: "", problem: null };

/** An unsent message for each channel, kept while chat is open. */
export function useDrafts() {
  const [drafts, setDrafts] = useState({});

  const updateDraft = useCallback(
    (channelId, update) =>
      setDrafts((current) => ({
        ...current,
        [channelId]: update(current[channelId] ?? EMPTY),
      })),
    []
  );

  return { getDraft: (channelId) => drafts[channelId] ?? EMPTY, updateDraft };
}
