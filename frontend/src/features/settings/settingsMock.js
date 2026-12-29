/**
 * MOCK: settings that have no back end yet. Values live in memory and reset on
 * refresh, nothing reads them, and the page marks them "Coming soon". To connect
 * one, load and save it here, then remove its `isMock` flag in sections.js.
 */
import { useState } from "react";

const DEFAULTS = {
  notifyMessages: true,
  notifyAnnouncements: true,
  notifyLibrary: false,
  enterToSend: true,
  messageDensity: "comfortable",
};

export function useMockSettings() {
  const [values, setValues] = useState(DEFAULTS);
  const setValue = (name, value) => setValues((current) => ({ ...current, [name]: value }));
  return { values, setValue };
}
