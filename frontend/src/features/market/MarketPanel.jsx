import { lazy, Suspense, useState } from "react";
import Button from "../../components/ui/Button";
import SegmentedControl from "../../components/ui/SegmentedControl";
import StateMessage from "../../components/ui/StateMessage";
import Change from "./Change";
import { RANGES } from "./markets";
import PriceTable from "./PriceTable";
import { formatPrice, summarise } from "./series";
import { usePriceSeries } from "./usePriceSeries";

// Loads the chart library separately from the rest of the dashboard
const PriceChart = lazy(() => import("./PriceChart"));

const VIEWS = [
  { value: "line", label: "Line" },
  { value: "candles", label: "Candles" },
  { value: "table", label: "Table" },
];

const timeFormat = new Intl.DateTimeFormat(undefined, { timeStyle: "short" });

const PlotSkeleton = () => (
  <div
    role="status"
    className="h-[18.75rem] animate-pulse rounded-xl bg-raised sm:h-[22rem] 2xl:h-[26rem]"
  >
    <span className="sr-only">Loading prices</span>
  </div>
);

function Plot({ view, ...props }) {
  if (view === "table") return <PriceTable {...props} />;
  return (
    <Suspense fallback={<PlotSkeleton />}>
      <PriceChart type={view} {...props} />
    </Suspense>
  );
}

/** The dashboard's main card: one market over one range. */
export default function MarketPanel({ market, range, onRangeChange }) {
  const { status, series, retry } = usePriceSeries(market.id, range.value);
  const [view, setView] = useState("line");
  const summary = series && summarise(series.points);
  // Dims the previous range while the next one loads
  const dimmed = status === "loading" && series ? "opacity-50" : "";

  return (
    <section
      aria-labelledby="market-title"
      className="min-w-0 rounded-2xl border border-line bg-surface p-4 sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id="market-title" className="font-semibold">
            {market.symbol} <span className="font-normal text-muted">{market.name}</span>
          </h2>
          {summary && (
            <div className={`mt-1 transition-opacity ${dimmed}`}>
              <p className="text-4xl font-semibold tracking-tight sm:text-5xl">
                {formatPrice(summary.close, market.digits)}
              </p>
              <p className="mt-1 flex items-center gap-x-2">
                <Change percent={summary.changePercent} />
                <span className="text-sm text-muted">{range.description}</span>
              </p>
            </div>
          )}
          {!summary && status === "loading" && (
            <div className="mt-2 h-16 w-48 animate-pulse rounded-lg bg-raised sm:h-[4.5rem]" />
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <SegmentedControl
            legend="Time range"
            options={RANGES}
            value={range.value}
            onChange={onRangeChange}
          />
          <SegmentedControl legend="View" options={VIEWS} value={view} onChange={setView} />
        </div>
      </div>

      <div className={`mt-4 transition-opacity ${dimmed}`}>
        {status === "error" && (
          <StateMessage
            tone="error"
            title="Couldn't load prices"
            action={
              <Button variant="secondary" onClick={retry}>
                Try again
              </Button>
            }
          >
            The price service may be busy. Wait a minute, then try again.
          </StateMessage>
        )}
        {status === "loading" && !series && <PlotSkeleton />}
        {series && (
          <Plot
            view={view}
            points={series.points}
            digits={market.digits}
            isDaily={range.isDaily}
            label={`${market.symbol} prices, ${range.description.toLowerCase()}`}
          />
        )}
      </div>

      {summary && (
        <>
          <dl className="mt-4 grid grid-cols-3 gap-4 border-t border-line pt-4">
            {[
              ["Open", summary.open],
              ["High", summary.high],
              ["Low", summary.low],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-sm text-muted">{label}</dt>
                <dd className="font-medium tabular-nums">{formatPrice(value, market.digits)}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-4 text-sm text-muted">
            Updated {timeFormat.format(new Date(series.fetchedAt))}. Prices are delayed and for
            learning only.
          </p>
        </>
      )}
    </section>
  );
}
