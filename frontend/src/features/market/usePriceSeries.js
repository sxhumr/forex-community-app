import { useEffect, useState } from "react";
import { fetchSeries } from "./marketApi";

// Often, because fetchSeries only asks the API when its copy is old
const CHECK_EVERY_MS = 60_000;

const EMPTY = { key: null, series: null, failed: false };

/**
 * A market's prices for a range. While another range loads, the last series
 * for the same market is still returned, so the chart keeps its place. Prices
 * stay up to date while the page is visible.
 */
export function usePriceSeries(marketId, range) {
  const key = `${marketId}:${range}`;
  const [result, setResult] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    const load = () => {
      if (document.visibilityState === "hidden") return;
      fetchSeries(marketId, range)
        .then((series) => {
          if (!active) return;
          setResult((current) =>
            current.key === key && current.series === series
              ? current
              : { key, series, failed: false }
          );
        })
        .catch(() => {
          if (!active) return;
          // A failed update keeps the prices on screen, which show their time
          setResult((current) =>
            current.key === key && current.series ? current : { key, series: null, failed: true }
          );
        });
    };
    load();
    const timer = setInterval(load, CHECK_EVERY_MS);
    document.addEventListener("visibilitychange", load);
    return () => {
      active = false;
      clearInterval(timer);
      document.removeEventListener("visibilitychange", load);
    };
  }, [key, marketId, range, attempt]);

  const isCurrent = result.key === key;
  return {
    /** @type {"loading" | "ready" | "error"} */
    status: !isCurrent ? "loading" : result.failed ? "error" : "ready",
    series: result.series?.marketId === marketId ? result.series : null,
    retry() {
      setResult(EMPTY);
      setAttempt((count) => count + 1);
    },
  };
}
