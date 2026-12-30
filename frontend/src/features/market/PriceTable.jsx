import { PLOT_HEIGHT } from "./MarketSkeleton";
import { formatPrice } from "./series";
import { pointTimeFormatter } from "./time";

/** Every price in the chart as text, newest first. */
export default function PriceTable({ points, digits, isDaily, label }) {
  const formatTime = pointTimeFormatter(isDaily);

  return (
    <div
      tabIndex={0}
      role="region"
      aria-label={label}
      className={`overflow-auto ${PLOT_HEIGHT}`}
    >
      <table className="w-full min-w-[30rem] text-sm tabular-nums">
        <thead className="sticky top-0 bg-surface text-muted">
          <tr>
            <th scope="col" className="py-2 text-left font-medium">
              Time
            </th>
            {["Open", "High", "Low", "Close"].map((name) => (
              <th key={name} scope="col" className="py-2 pl-3 text-right font-medium">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {[...points].reverse().map(({ time, open, high, low, close }) => (
            <tr key={time}>
              <th scope="row" className="whitespace-nowrap py-1.5 text-left font-normal">
                {formatTime(time)}
              </th>
              {[open, high, low, close].map((value, i) => (
                <td key={i} className="py-1.5 pl-3 text-right">
                  {formatPrice(value, digits)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
