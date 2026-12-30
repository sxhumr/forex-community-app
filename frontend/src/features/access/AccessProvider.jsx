import { useCallback, useEffect, useMemo, useState } from "react";
import { AccessContext } from "./access";
import { fetchAccess } from "./accessApi";
import { nextCheckDelay, withoutExpiredAccess } from "./expiry";

const UNKNOWN = { status: "loading", isAdmin: false, hasPaidAccess: false, paidUntil: null };

/** Loads the user's access, again when they come back to the tab, and when it ends. */
export default function AccessProvider({ children }) {
  const [access, setAccess] = useState(UNKNOWN);
  const [attempt, setAttempt] = useState(0);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const refresh = useCallback(() => {
    setIsRefreshing(true);
    setAttempt((count) => count + 1);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    fetchAccess(controller.signal)
      .then((data) => setAccess({ status: "ready", ...data }))
      .catch(() => {
        if (controller.signal.aborted) return;
        setAccess((current) =>
          current.status === "ready" ? withoutExpiredAccess(current) : { ...current, status: "error" }
        );
      })
      .finally(() => !controller.signal.aborted && setIsRefreshing(false));
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    const onVisible = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refresh]);

  // Runs after every answer, because each one is a new object
  useEffect(() => {
    const delay = nextCheckDelay(access);
    if (delay === null) return;
    const timer = setTimeout(refresh, delay);
    return () => clearTimeout(timer);
  }, [access, refresh]);

  const value = useMemo(() => ({ ...access, isRefreshing, refresh }), [access, isRefreshing, refresh]);

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}
