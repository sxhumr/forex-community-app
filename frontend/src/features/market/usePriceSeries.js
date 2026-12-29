import { useEffect, useState } from "react";
import { fetchSeries } from "./marketApi";

const EMPTY = { key: null, series: null, failed: false };

/**
 * A market's prices for a range. While another range loads, the last series
 * for the same market is still returned, so the chart keeps its place.
 */
export function usePriceSeries(marketId, range) {
  const key = `${marketId}:${range}`;
  const [result, setResult] = useState(EMPTY);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let active = true;
    fetchSeries(marketId, range)
      .then((series) => active && setResult({ key, series, failed: false }))
      .catch(() => active && setResult({ key, series: null, failed: true }));
    return () => {
      active = false;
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
