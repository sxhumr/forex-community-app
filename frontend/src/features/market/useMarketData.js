import { useCallback, useEffect, useState } from "react";
import http from "../../services/http";

const ROWS = 10;

/** Latest one-minute closing prices for a symbol. */
export function useMarketData(symbol) {
  const [state, setState] = useState({ status: "loading", prices: [] });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    http
      .get("/market/pair", { params: { symbol }, signal: controller.signal })
      .then(({ data }) =>
        setState({ status: "ready", prices: (data.values ?? []).slice(0, ROWS) })
      )
      .catch(() => {
        if (!controller.signal.aborted) setState({ status: "error", prices: [] });
      });
    return () => controller.abort();
  }, [symbol, attempt]);

  const retry = useCallback(() => {
    setState({ status: "loading", prices: [] });
    setAttempt((count) => count + 1);
  }, []);

  return { ...state, retry };
}
