import { useCallback, useEffect, useMemo, useState } from "react";
import { AccessContext } from "./access";
import { fetchAccess } from "./accessApi";

const UNKNOWN = { status: "loading", isAdmin: false, hasPaidAccess: false, paidUntil: null };

/** Loads the user's access, and again whenever they come back to the tab. */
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
        // A failed refresh keeps what we already know
        setAccess((current) =>
          current.status === "ready" ? current : { ...current, status: "error" }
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

  const value = useMemo(() => ({ ...access, isRefreshing, refresh }), [access, isRefreshing, refresh]);

  return <AccessContext.Provider value={value}>{children}</AccessContext.Provider>;
}
