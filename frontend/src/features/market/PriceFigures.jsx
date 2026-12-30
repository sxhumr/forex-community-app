import { formatPrice } from "./series";

const timeFormat = new Intl.DateTimeFormat(undefined, { timeStyle: "short" });

/** Open, high and low for the period, and when the prices were fetched. */
export default function PriceFigures({ summary, digits, fetchedAt }) {
  const figures = [
    ["Open", summary.open],
    ["High", summary.high],
    ["Low", summary.low],
  ];

  return (
    <>
      <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4">
        {figures.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted">{label}</dt>
            <dd className="font-semibold tabular-nums">{formatPrice(value, digits)}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 text-sm text-muted">
        Updated {timeFormat.format(new Date(fetchedAt))}. Prices are delayed and for learning only.
      </p>
    </>
  );
}
