import { useId, useState } from "react";
import Icon from "./Icon";

/** `trailing` sits inside the right edge. Password fields get a show button there. */
export default function TextField({ label, hint, type, trailing, className = "", ...props }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const [isRevealed, setIsRevealed] = useState(false);
  const isPassword = type === "password";

  const revealButton = isPassword && (
    <button
      type="button"
      onClick={() => setIsRevealed(!isRevealed)}
      aria-label={`${isRevealed ? "Hide" : "Show"} ${label.toLowerCase()}`}
      className="pressable grid h-11 w-11 place-items-center rounded-control text-muted hover:text-fg"
    >
      <Icon name={isRevealed ? "hide" : "show"} />
    </button>
  );
  const end = revealButton || trailing;

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          type={isPassword && isRevealed ? "text" : type}
          aria-describedby={hint ? hintId : undefined}
          className={`min-h-12 w-full rounded-control border border-control bg-bg py-2 pl-3.5 text-fg transition-colors duration-fast placeholder:text-muted hover:border-fg/60 focus:border-accent ${
            end ? "pr-12" : "pr-3.5"
          } ${className}`}
          {...props}
        />
        {end && <div className="absolute inset-y-0 right-0.5 flex items-center">{end}</div>}
      </div>
      {hint && (
        <p id={hintId} className="mt-1.5 text-sm text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
