import { useEffect, useState } from "react";

const INITIAL = { load: null, status: "loading", data: null };

/**
 * Loads data when the component mounts and whenever `load` changes. The previous
 * data stays until the next arrives, and `isUpdating` is true meanwhile.
 * @template T
 * @param {(signal: AbortSignal) => Promise<T>} load  Must be stable, so wrap it in useCallback
 * @param {{ delayMs?: number }} [options]  Waits first, for example while someone types
 */
export function useLoad(load, { delayMs = 0 } = {}) {
  const [result, setResult] = useState(INITIAL);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const finish = (next) => {
      if (!controller.signal.aborted) setResult({ load, ...next });
    };
    const start = () =>
      load(controller.signal).then(
        (data) => finish({ status: "ready", data }),
        () => finish({ status: "error", data: null })
      );
    const timer = delayMs ? setTimeout(start, delayMs) : void start();
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [load, delayMs, attempt]);

  return {
    /** @type {"loading" | "ready" | "error"} */
    status: result.status,
    /** @type {T | null} */
    data: result.data,
    isUpdating: result.status !== "loading" && result.load !== load,
    retry() {
      setResult(INITIAL);
      setAttempt((count) => count + 1);
    },
    /** Changes loaded data in place, for example after saving. */
    updateData: (update) =>
      setResult((current) =>
        current.data === null ? current : { ...current, data: update(current.data) }
      ),
  };
}
