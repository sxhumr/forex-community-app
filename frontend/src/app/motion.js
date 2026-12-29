/** Timings that JavaScript needs, in milliseconds. The CSS tokens are in index.css. */
export const MOTION = {
  /** Loading states only appear after this, so fast loads never flash. Matches --motion-delay. */
  loadingDelay: 150,
  /** How long a skeleton takes to fade out. Matches --motion-base. */
  skeletonFade: 200,
  /** Login to dashboard: the rain covers the login page, then falls away. */
  loginCover: 180,
  loginReveal: 640,
};

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
