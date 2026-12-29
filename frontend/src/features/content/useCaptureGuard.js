import { useEffect, useState } from "react";
import { isCaptureKey } from "./protectionConfig";

/**
 * Reports when a capture attempt is suspected. Losing focus clears itself when
 * focus returns. A capture key stays suspected until `dismiss` is called.
 * @param {import("./protectionConfig").ProtectionTriggers} triggers
 */
export function useCaptureGuard({ captureKeys, windowBlur, hiddenTab }) {
  const [keyPressed, setKeyPressed] = useState(false);
  const [blurred, setBlurred] = useState(false);
  const [tabHidden, setTabHidden] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    const onKey = (event) => isCaptureKey(event) && setKeyPressed(true);

    if (captureKeys) {
      window.addEventListener("keydown", onKey, { signal, capture: true });
      // Windows only sends keyup for PrintScreen
      window.addEventListener("keyup", onKey, { signal, capture: true });
    }
    if (windowBlur) {
      window.addEventListener("blur", () => setBlurred(true), { signal });
      window.addEventListener("focus", () => setBlurred(false), { signal });
    }
    if (hiddenTab) {
      document.addEventListener("visibilitychange", () => setTabHidden(document.hidden), {
        signal,
      });
    }
    return () => controller.abort();
  }, [captureKeys, windowBlur, hiddenTab]);

  return {
    isSuspected:
      (captureKeys && keyPressed) || (windowBlur && blurred) || (hiddenTab && tabHidden),
    dismiss() {
      setKeyPressed(false);
      setBlurred(false);
    },
  };
}
