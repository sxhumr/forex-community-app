import { useId } from "react";
import Icon from "../../components/ui/Icon";
import { useTheme } from "./theme";

const OPTIONS = [
  { value: "system", label: "System theme", icon: "monitor" },
  { value: "light", label: "Light theme", icon: "sun" },
  { value: "dark", label: "Dark theme", icon: "moon" },
];

export default function ThemeToggle() {
  const { preference, setPreference } = useTheme();
  const name = useId();

  return (
    <fieldset className="flex rounded-lg border border-line bg-surface p-0.5">
      <legend className="sr-only">Theme</legend>
      {OPTIONS.map(({ value, label, icon }) => (
        <label
          key={value}
          title={label}
          className="grid h-8 w-8 cursor-pointer place-items-center rounded-md text-muted hover:text-fg has-[:checked]:bg-raised has-[:checked]:text-fg has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent"
        >
          <input
            type="radio"
            name={name}
            value={value}
            checked={preference === value}
            onChange={() => setPreference(value)}
            className="sr-only"
          />
          <Icon name={icon} />
          <span className="sr-only">{label}</span>
        </label>
      ))}
    </fieldset>
  );
}
