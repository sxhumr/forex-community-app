/** Marks sample content and features that aren't ready. */
export default function Badge({ className = "", children }) {
  return (
    <span
      className={`shrink-0 rounded-inner border border-warning/50 px-1.5 py-0.5 text-xs font-medium leading-tight text-warning ${className}`}
    >
      {children}
    </span>
  );
}
