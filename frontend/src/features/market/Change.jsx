import Icon from "../../components/ui/Icon";
import { formatPercent } from "./series";

/** Percentage change. The arrow and sign carry the direction, not just colour. */
export default function Change({ percent, className = "" }) {
  const isUp = percent >= 0;
  return (
    <span
      className={`inline-flex items-center gap-1 font-medium tabular-nums ${
        isUp ? "text-accent" : "text-danger"
      } ${className}`}
    >
      <Icon name={isUp ? "up" : "down"} className="h-3.5 w-3.5" />
      {formatPercent(percent)}
    </span>
  );
}
