const TONES = {
  danger: "border-danger/50 bg-danger/10 text-danger",
  warning: "border-warning/50 bg-warning/10 text-warning",
};

export default function Alert({ tone = "danger", children, className = "" }) {
  return (
    <div
      role={tone === "danger" ? "alert" : "status"}
      className={`rounded-control border px-3 py-2 text-sm ${TONES[tone]} ${className}`}
    >
      {children}
    </div>
  );
}
