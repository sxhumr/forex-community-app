import { useEffect, useRef } from "react";
import { useTheme } from "../../app/theme/theme";
import { createRain } from "./rain";

const REDUCED_MOTION = "(prefers-reduced-motion: reduce)";
const SMALL_SCREEN = "(max-width: 767px)";

/**
 * Decorative background. Runs slower with fewer glyphs on small screens,
 * pauses in hidden tabs, and is a single still frame for reduced motion.
 */
export default function DigitalRain({ className = "" }) {
  const canvasRef = useRef(null);
  const { theme } = useTheme();

  useEffect(() => {
    const canvas = canvasRef.current;
    const small = window.matchMedia(SMALL_SCREEN).matches;
    const motion = window.matchMedia(REDUCED_MOTION);
    const rain = createRain(canvas, { cell: small ? 22 : 20 });
    const frameTime = 1000 / (small ? 12 : 20);

    const channels = getComputedStyle(document.documentElement).getPropertyValue("--color-accent");
    const color = `rgb(${channels.trim().split(/\s+/).join(",")})`;
    const strength = theme === "dark" ? 0.9 : 0.4;

    let frame = 0;
    let last = 0;

    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      if (now - last < frameTime) return;
      last = now;
      rain.step();
      rain.draw(color, strength);
    };

    const update = () => {
      cancelAnimationFrame(frame);
      if (!motion.matches && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const observer = new ResizeObserver(() => {
      rain.resize();
      rain.draw(color, strength);
    });

    observer.observe(canvas);
    motion.addEventListener("change", update);
    document.addEventListener("visibilitychange", update);
    update();

    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", update);
      document.removeEventListener("visibilitychange", update);
    };
  }, [theme]);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} />;
}
