import { useId } from "react";
import GlideHighlight from "./GlideHighlight";
import Icon from "./Icon";

/**
 * One choice from a few options, as native radio buttons. Give an option an
 * `icon` to show that instead of its label, or beside it with `showLabels`.
 * @param {{ options: { value: string, label: string, icon?: string }[], showLabels?: boolean }} props
 */
export default function SegmentedControl({ legend, options, value, onChange, showLabels = false }) {
  const name = useId();

  return (
    <fieldset className="relative flex shrink-0 rounded-control bg-raised p-0.5 [--glide-radius:0.625rem]">
      <legend className="sr-only">{legend}</legend>
      <GlideHighlight activeKey={value} className="bg-surface" />
      {options.map((option) => (
        <label
          key={option.value}
          title={option.icon && !showLabels ? option.label : undefined}
          data-active={value === option.value}
          className={`pressable relative flex min-h-10 cursor-pointer items-center justify-center gap-2 rounded-inner text-sm font-semibold text-muted hover:text-fg has-[:checked]:text-fg has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent md:min-h-8 ${
            option.icon && !showLabels ? "w-10" : "min-w-11 flex-1 px-3"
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
          <span className={option.icon && !showLabels ? "sr-only" : ""}>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}
