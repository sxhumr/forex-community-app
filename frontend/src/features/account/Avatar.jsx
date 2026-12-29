import { initials } from "./initials";

export default function Avatar({ name, className = "h-9 w-9 text-sm" }) {
  return (
    <span
      aria-hidden="true"
      className={`grid shrink-0 select-none place-items-center rounded-full bg-accent font-bold text-accent-fg ${className}`}
    >
      {initials(name)}
    </span>
  );
}
