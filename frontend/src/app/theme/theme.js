import { createContext, useContext } from "react";

export const THEME_STORAGE_KEY = "theme";
const DARK_QUERY = "(prefers-color-scheme: dark)";

/** @typedef {"system" | "light" | "dark"} ThemePreference */

export const ThemeContext = createContext(null);

/** @returns {{ preference: ThemePreference, theme: "light" | "dark", setPreference: (p: ThemePreference) => void }} */
export const useTheme = () => useContext(ThemeContext);

/** @returns {ThemePreference} */
export function readPreference() {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    return saved === "light" || saved === "dark" ? saved : "system";
  } catch {
    return "system"; // Storage can be blocked
  }
}

/** @param {ThemePreference} preference */
export function savePreference(preference) {
  try {
    if (preference === "system") localStorage.removeItem(THEME_STORAGE_KEY);
    else localStorage.setItem(THEME_STORAGE_KEY, preference);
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
