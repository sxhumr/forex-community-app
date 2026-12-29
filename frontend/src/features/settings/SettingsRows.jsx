import Icon from "../../components/ui/Icon";

const rowClass = "flex min-h-14 w-full items-center gap-3 px-4 py-2.5 text-left sm:px-5";

export const ComingSoon = () => (
  <span className="shrink-0 rounded-md border border-warning/50 px-1.5 py-0.5 text-xs font-medium text-warning">
    Coming soon
  </span>
);

function RowText({ label, hint }) {
  return (
    <span className="min-w-0 flex-1">
      <span className="block font-medium">{label}</span>
      {hint && <span className="block text-sm text-muted">{hint}</span>}
    </span>
  );
}

/** A setting's current value, or any control passed as children. */
export function SettingsRow({ icon, label, hint, value, isMock, children }) {
  return (
    <div className={`${rowClass} flex-wrap`}>
      {icon && <Icon name={icon} className="h-5 w-5 text-muted" />}
      <RowText label={label} hint={hint} />
      {value && <span className="min-w-0 max-w-full truncate text-muted">{value}</span>}
      {isMock && <ComingSoon />}
      {children}
    </div>
  );
}

/** An on or off setting. The whole row is the switch, so it is easy to hit. */
export function SettingsSwitch({ label, hint, checked, onChange }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`pressable group ${rowClass} hover:bg-raised/50 focus-visible:-outline-offset-2`}
    >
      <RowText label={label} hint={hint} />
      <span
        aria-hidden="true"
        className="flex h-7 w-12 shrink-0 rounded-full bg-control p-0.5 transition-colors duration-base group-aria-checked:bg-accent"
      >
        <span className="h-6 w-6 rounded-full bg-surface transition-transform duration-base group-aria-checked:translate-x-5" />
      </span>
    </button>
  );
}

/** A row that does something straight away. */
export function SettingsAction({ icon, label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pressable ${rowClass} font-medium hover:bg-raised/50 focus-visible:-outline-offset-2`}
    >
      <Icon name={icon} className="h-5 w-5 text-muted" />
      {label}
    </button>
  );
}
