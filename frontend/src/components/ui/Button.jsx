import Spinner from "./Spinner";

const VARIANTS = {
  primary: "bg-accent text-accent-fg hover:bg-accent/90",
  secondary: "border border-control bg-surface text-fg hover:bg-raised",
  ghost: "text-muted hover:bg-raised hover:text-fg",
  danger: "text-danger hover:bg-danger/10",
};

const SIZES = {
  md: "min-h-12 px-5 py-2",
  sm: "min-h-10 px-3 py-1 text-sm",
  icon: "h-11 w-11",
  none: "",
};

/**
 * `busyLabel` says what is happening, such as "Logging in". While `isBusy`, a
 * spinner replaces the content, the width stays the same and clicks are ignored.
 */
export default function Button({
  variant = "primary",
  size = "md",
  type = "button",
  isBusy = false,
  busyLabel = "Working",
  disabled,
  className = "",
  children,
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || isBusy}
      aria-busy={isBusy || undefined}
      className={`pressable relative inline-flex shrink-0 items-center justify-center rounded-control font-semibold disabled:cursor-not-allowed disabled:opacity-60 aria-busy:cursor-progress aria-busy:opacity-100 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    >
      <span
        className={`inline-flex items-center justify-center gap-2 transition-opacity duration-fast ${
          isBusy ? "opacity-0 delay-loading" : ""
        }`}
      >
        {children}
      </span>
      {isBusy && (
        <span className="absolute inset-0 grid place-items-center">
          <Spinner label={busyLabel} />
        </span>
      )}
    </button>
  );
}
