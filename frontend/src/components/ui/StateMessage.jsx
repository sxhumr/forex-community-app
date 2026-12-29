import Icon from "./Icon";

/** Shared empty and error state. */
export default function StateMessage({ icon, title, children, action, tone = "status" }) {
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className="mx-auto flex max-w-sm flex-col items-center gap-2 px-4 py-10 text-center"
    >
      {icon && (
        <span className="mb-2 grid h-14 w-14 place-items-center rounded-full bg-accent/10 text-accent">
          <Icon name={icon} className="h-7 w-7" />
        </span>
      )}
      <p className={`font-semibold ${tone === "error" ? "text-danger" : "text-fg"}`}>{title}</p>
      {children && <p className="text-sm text-muted">{children}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}
