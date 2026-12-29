/** The standard surface for a block of content. */
export default function Card({ className = "", ...props }) {
  return (
    <section
      className={`min-w-0 rounded-card border border-line bg-surface shadow-card ${className}`}
      {...props}
    />
  );
}
