import { useId } from "react";
import Icon from "./Icon";

/**
 * One choice from a few options, as native radio buttons. Give an option an
 * `icon` to show that instead of its label.
 * @param {{ options: { value: string, label: string, icon?: string }[] }} props
 */
export default function SegmentedControl({ legend, options, value, onChange }) {
  const name = useId();

  return (
    <fieldset className="flex shrink-0 rounded-lg bg-raised p-0.5">
      <legend className="sr-only">{legend}</legend>
      {options.map((option) => (
        <label
          key={option.value}
          title={option.icon ? option.label : undefined}
          className={`grid min-h-10 cursor-pointer place-items-center rounded-md text-sm font-medium text-muted transition-colors hover:text-fg has-[:checked]:bg-surface has-[:checked]:text-fg has-[:checked]:shadow-sm has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent md:min-h-8 ${
            option.icon ? "w-9" : "min-w-11 px-3"
          }`}
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            checked={value === option.value}
            onChange={() => onChange(option.value)}
            className="sr-only"
          />
          {option.icon && <Icon name={option.icon} />}
          <span className={option.icon ? "sr-only" : ""}>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
