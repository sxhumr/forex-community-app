import { useEffect, useState } from "react";
import { MOTION } from "../../app/motion";

/** One placeholder block. Size it to match the content it stands in for. */
export const Skeleton = ({ className = "" }) => (
  <span aria-hidden="true" className={`skeleton block ${className}`} />
);

// Lets a page's skeleton carry straight on from the one shown while its code loaded
let visibleSkeletons = 0;

/** A skeleton that appears after a moment and fades out over the content. */
export function SkeletonLayer({ isLoading, label, className = "", children }) {
  const [isShown, setIsShown] = useState(() => isLoading && visibleSkeletons > 0);

  useEffect(() => {
    if (isShown === isLoading) return;
    const timer = setTimeout(
      () => setIsShown(isLoading),
      isLoading ? MOTION.loadingDelay : MOTION.skeletonFade
    );
    return () => clearTimeout(timer);
  }, [isLoading, isShown]);

  useEffect(() => {
    if (!isLoading || !isShown) return;
    visibleSkeletons += 1;
    return () => {
      visibleSkeletons -= 1;
    };
  }, [isLoading, isShown]);

  if (!isLoading && !isShown) return null;

  return (
    <div
      className={
        isLoading ? className : `pointer-events-none absolute inset-x-0 top-0 ${className}`
      }
    >
      {isLoading && (
        <span role="status" className="sr-only">
          Loading {label}
        </span>
      )}
      <div
        aria-hidden="true"
        className={`h-full transition-opacity duration-base ${
          isLoading && isShown ? "opacity-100" : "opacity-0"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Shows `skeleton` while loading, then fades to the children in the same place.
 * Shape the skeleton like the content, so nothing moves.
 */
export default function Handoff({ isLoading, label, skeleton, className = "", children }) {
  return (
    <div aria-busy={isLoading || undefined} className={`relative ${className}`}>
      {!isLoading && <div className="arrive h-full">{children}</div>}
      <SkeletonLayer isLoading={isLoading} label={label}>
        {skeleton}
      </SkeletonLayer>
    </div>
  );
}
