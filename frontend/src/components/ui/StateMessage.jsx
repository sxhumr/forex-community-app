/** Shared loading, empty and error state. */
export default function StateMessage({ title, children, action, tone = "status" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="mx-auto flex max-w-sm flex-col items-center gap-2 px-4 py-10 text-center"
    >
      <p className={`font-medium ${tone === "error" ? "text-danger" : "text-fg"}`}>{title}</p>
      {children && <p className="text-sm text-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
