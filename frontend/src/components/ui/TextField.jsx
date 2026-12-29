import { useId } from "react";

export default function TextField({ label, hint, className = "", ...props }) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        aria-describedby={hint ? hintId : undefined}
        className={`min-h-11 w-full rounded-lg border border-control bg-bg px-3 py-2 text-fg placeholder:text-muted ${className}`}
        {...props}
      />
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
