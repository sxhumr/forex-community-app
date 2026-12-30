import { SkeletonLayer } from "./Skeleton";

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
