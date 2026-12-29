import Icon from "./Icon";

/**
 * For actions and in-place loads. Appears after a moment, so fast ones don't
 * flash. `label` is announced, and shown when `showLabel` is set.
 */
export default function Spinner({ label, showLabel = false, className = "h-5 w-5" }) {
  return (
    <span role="status" className="appear-late inline-flex items-center gap-2">
      <Icon name="spinner" className={`animate-spin ${className}`} />
      <span className={showLabel ? "" : "sr-only"}>{label}</span>
    </span>
  );
}
