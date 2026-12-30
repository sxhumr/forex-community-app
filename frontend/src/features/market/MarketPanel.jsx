import { useState } from "react";
import Card from "../../components/ui/Card";
import Handoff from "../../components/ui/Handoff";
import LoadError from "../../components/ui/LoadError";
import SegmentedControl from "../../components/ui/SegmentedControl";
import Spinner from "../../components/ui/Spinner";
import { RANGES } from "./markets";
import { FiguresSkeleton, HeadlineSkeleton, PlotSkeleton } from "./MarketSkeleton";
import PriceFigures from "./PriceFigures";
import PriceHeadline from "./PriceHeadline";
import PricePlot from "./PricePlot";
import { summarise } from "./series";
import { usePriceSeries } from "./usePriceSeries";

const VIEWS = [
  { value: "line", label: "Line" },
  { value: "candles", label: "Candles" },
  { value: "table", label: "Table" },
];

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
                <PriceHeadline summary={summary} digits={market.digits} period={range.description} />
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

      <Handoff isLoading={isFirstLoad} label="chart" skeleton={<PlotSkeleton />} className="mt-4">
        {status === "error" && (
          <LoadError title="Couldn't load prices" onRetry={retry}>
            The price service may be busy. Wait a minute, then try again.
          </LoadError>
        )}
        {series && (
          <div className={dimmed}>
            <PricePlot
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
            <PriceFigures summary={summary} digits={market.digits} fetchedAt={series.fetchedAt} />
          )}
        </Handoff>
      )}
    </Card>
  );
}
