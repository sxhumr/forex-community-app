import { useLayoutEffect, useMemo, useState, useSyncExternalStore } from "react";
import {
  ThemeContext,
  readPreference,
  savePreference,
  subscribeToSystemTheme,
  systemPrefersDark,
} from "./theme";

export default function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState(readPreference);
  const systemIsDark = useSyncExternalStore(subscribeToSystemTheme, systemPrefersDark);
  const systemTheme = systemIsDark ? "dark" : "light";
  const theme = preference === "system" ? systemTheme : preference;

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  const value = useMemo(
    () => ({
      preference,
      theme,
      setPreference(next) {
        savePreference(next);
        setPreferenceState(next);
      },
    }),
    [preference, theme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
