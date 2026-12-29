const VARIANTS = {
  primary: "bg-accent text-accent-fg hover:bg-accent/90",
  secondary: "border border-control bg-surface text-fg hover:bg-raised",
  ghost: "text-muted hover:bg-raised hover:text-fg",
  danger: "text-danger hover:bg-danger/10",
};

const SIZES = {
  md: "min-h-11 px-4 py-2",
  sm: "min-h-9 px-3 py-1 text-sm",
  icon: "h-10 w-10",
};

export default function Button({
  variant = "primary",
  size = "md",
  type = "button",
  className = "",
  ...props
}) {
  return (
    <button
      type={type}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${VARIANTS[variant]} ${SIZES[size]} ${className}`}
      {...props}
    />
  );
}
