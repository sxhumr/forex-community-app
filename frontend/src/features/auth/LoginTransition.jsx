import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../../app/motion";
import { tokenColor } from "../../app/theme/theme";
import { LoginTransitionContext } from "./loginTransition";
import { createRainReveal } from "./rainReveal";

/** Decorative. Clicks pass through, and the page underneath loads as normal. */
function RainReveal({ onDone }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const reveal = createRainReveal(canvasRef.current, {
      background: tokenColor("bg"),
      color: tokenColor("accent"),
    });
    let frame;
    const start = performance.now(); // Slow frames are skipped, so it never runs longer
    const tick = (now) => {
      if (reveal.draw(Math.max(now - start, 0))) frame = requestAnimationFrame(tick);
      else onDone();
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [onDone]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-testid="login-transition"
      className="pointer-events-none fixed inset-0 z-30 h-full w-full"
    />
  );
}

/**
 * Sits above the routes, so the transition outlives the login page. Whether it
 * is playing is only kept in memory, so a refresh never replays it.
 */
export default function LoginTransition({ children }) {
  const [isPlaying, setIsPlaying] = useState(false);
  const play = useCallback(() => setIsPlaying(!prefersReducedMotion()), []);
  const stop = useCallback(() => setIsPlaying(false), []);

  return (
    <LoginTransitionContext.Provider value={play}>
      {children}
      {isPlaying && <RainReveal onDone={stop} />}
    </LoginTransitionContext.Provider>
  );
}
