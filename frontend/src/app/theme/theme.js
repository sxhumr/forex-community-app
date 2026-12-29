import { createContext, useContext } from "react";

export const THEME_STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** @typedef {"light" | "dark" | "system"} ThemePreference */

const PREFERENCES = ["light", "dark", "system"];
const DEFAULT_PREFERENCE = "light";

export const ThemeContext = createContext(null);

/** @returns {{ preference: ThemePreference, theme: "light" | "dark", setPreference: (p: ThemePreference) => void }} */
export const useTheme = () => useContext(ThemeContext);

/** @returns {ThemePreference} */
export function readPreference() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return PREFERENCES.includes(saved) ? saved : DEFAULT_PREFERENCE;
  } catch {
    return DEFAULT_PREFERENCE; // Storage can be blocked
  }
}

/** @param {ThemePreference} preference */
export function savePreference(preference) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // The choice still applies until the page is closed
  }
}

export const systemPrefersDark = () => window.matchMedia(DARK_QUERY).matches;

export function subscribeToSystemTheme(onChange) {
  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

/** A design token as an rgba() string, for canvas drawing. */
export function tokenColor(name, alpha = 1) {
  const channels = getComputedStyle(document.documentElement).getPropertyValue(`--color-${name}`);
  return `rgba(${channels.trim().split(/\s+/).join(", ")}, ${alpha})`;
}
