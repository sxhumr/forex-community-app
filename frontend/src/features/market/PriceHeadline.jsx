import Change from "./Change";
import { formatPrice } from "./series";

/** The latest price and how much it moved over the period. */
export default function PriceHeadline({ summary, digits, period }) {
  return (
    <>
      <p className="text-4xl font-bold tracking-tight sm:text-5xl">
        {formatPrice(summary.close, digits)}
      </p>
      <p className="mt-1 flex items-center gap-x-2">
        <Change percent={summary.changePercent} />
        <span className="text-sm text-muted">{period}</span>
      </p>
    </>
  );
}
