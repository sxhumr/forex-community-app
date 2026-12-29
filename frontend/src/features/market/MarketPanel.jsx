import { lazy, Suspense, useState } from "react";
import Button from "../../components/ui/Button";
import Card from "../../components/ui/Card";
import SegmentedControl from "../../components/ui/SegmentedControl";
import Handoff, { Skeleton } from "../../components/ui/Skeleton";
import Spinner from "../../components/ui/Spinner";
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

const PLOT_HEIGHT = "h-[18.75rem] sm:h-[22rem] 2xl:h-[26rem]";
const PlotSkeleton = () => <Skeleton className={`!rounded-control ${PLOT_HEIGHT}`} />;

const HeadlineSkeleton = () => (
  <>
    <Skeleton className="h-10 w-48 sm:h-12 sm:w-60" />
    <Skeleton className="mt-1.5 h-5 w-32" />
  </>
);

const FiguresSkeleton = () => (
  <>
    <div className="grid grid-cols-3 gap-4 border-t border-line pt-4">
      {[0, 1, 2].map((key) => (
        <div key={key} className="h-11 space-y-1.5">
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-5 w-20" />
        </div>
      ))}
    </div>
    <Skeleton className="mt-4 h-5 w-64 max-w-full" />
  </>
);

function Plot({ view, ...props }) {
  if (view === "table") return <PriceTable {...props} />;
  return (
    <Suspense fallback={<Handoff isLoading label="chart" skeleton={<PlotSkeleton />} />}>
      <PriceChart type={view} {...props} />
    </Suspense>
  );
}

/** The dashboard's main card: one market over one range. */
export default function MarketPanel({ market, range, onRangeChange }) {
  const { status, series, retry } = usePriceSeries(market.id, range.value);
  const [view, setView] = useState("line");
  const summary = series && summarise(series.points);
  const isFirstLoad = status === "loading" && !series;
  // The previous range stays, dimmed, while the next one loads
  const isRefreshing = status === "loading" && Boolean(series);
  const dimmed = `transition-opacity duration-base ${isRefreshing ? "opacity-50 delay-loading" : ""}`;

  return (
    <Card aria-labelledby="market-title" className="p-4 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div>
          <h2 id="market-title" className="flex items-center gap-2 text-lg font-bold">
            <span>
              {market.symbol} <span className="font-normal text-muted">{market.name}</span>
            </span>
            {isRefreshing && <Spinner label="Loading prices" className="h-4 w-4 text-muted" />}
          </h2>
          <Handoff
            isLoading={isFirstLoad}
            label="price"
            skeleton={<HeadlineSkeleton />}
            className="mt-1 min-h-[4.25rem] sm:min-h-[4.75rem]"
          >
            {summary && (
              <div className={dimmed}>
                <p className="text-4xl font-bold tracking-tight sm:text-5xl">
                  {formatPrice(summary.close, market.digits)}
                </p>
                <p className="mt-1 flex items-center gap-x-2">
                  <Change percent={summary.changePercent} />
                  <span className="text-sm text-muted">{range.description}</span>
                </p>
              </div>
            )}
          </Handoff>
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

      <Handoff
        isLoading={isFirstLoad}
        label="chart"
        skeleton={<PlotSkeleton />}
        className="mt-4"
      >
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
        {series && (
          <div className={dimmed}>
            <Plot
              view={view}
              points={series.points}
              digits={market.digits}
              isDaily={range.isDaily}
              label={`${market.symbol} prices, ${range.description.toLowerCase()}`}
            />
          </div>
        )}
      </Handoff>

      {status !== "error" && (
        <Handoff
          isLoading={isFirstLoad}
          label="figures"
          skeleton={<FiguresSkeleton />}
          className="mt-4 min-h-[8.25rem] sm:min-h-[7rem]"
        >
          {summary && (
            <>
              <dl className="grid grid-cols-3 gap-4 border-t border-line pt-4">
                {[
                  ["Open", summary.open],
                  ["High", summary.high],
                  ["Low", summary.low],
                ].map(([label, value]) => (
                  <div key={label}>
                    <dt className="text-sm text-muted">{label}</dt>
                    <dd className="font-semibold tabular-nums">
                      {formatPrice(value, market.digits)}
                    </dd>
                  </div>
                ))}
              </dl>
              <p className="mt-4 text-sm text-muted">
                Updated {timeFormat.format(new Date(series.fetchedAt))}. Prices are delayed and for
                learning only.
              </p>
            </>
          )}
        </Handoff>
      )}
    </Card>
  );
}
