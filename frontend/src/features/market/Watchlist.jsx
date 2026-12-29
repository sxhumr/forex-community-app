import { Link } from "react-router-dom";
import GlideHighlight from "../../components/ui/GlideHighlight";
import { Skeleton } from "../../components/ui/Skeleton";
import Change from "./Change";
import { MARKETS } from "./markets";
import { formatPrice, sparklinePath, summarise } from "./series";
import { usePriceSeries } from "./usePriceSeries";

const SPARK_WIDTH = 72;
const SPARK_HEIGHT = 28;

function WatchlistRow({ market, isActive }) {
  const { status, series } = usePriceSeries(market.id, "1D");
  const summary = series && summarise(series.points);

  return (
    <li>
      <Link
        to={`/dashboard?symbol=${market.id}`}
        aria-current={isActive ? "true" : undefined}
        className={`pressable relative grid min-h-16 grid-cols-[minmax(0,1fr)_4.5rem_6rem] items-center gap-3 rounded-control px-3 py-2 ${
          isActive ? "" : "hover:bg-raised/60"
        }`}
        data-active={isActive}
      >
        <span className="min-w-0">
          <span className="block font-semibold">{market.symbol}</span>
          <span className="block truncate text-sm text-muted">{market.name}</span>
        </span>

        {summary && (
          <>
            <svg
              aria-hidden="true"
              viewBox={`0 -2 ${SPARK_WIDTH} ${SPARK_HEIGHT + 4}`}
              className="arrive h-8 w-full text-control"
            >
              <path
                d={sparklinePath(series.points, SPARK_WIDTH, SPARK_HEIGHT)}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <span className="arrive text-right">
              <span className="block font-medium tabular-nums">{formatPrice(summary.close, market.digits)}</span>
              <Change percent={summary.changePercent} className="text-sm" />
            </span>
          </>
        )}
        {status === "error" && (
          <span className="col-span-2 text-right text-sm text-muted">Unavailable</span>
        )}
        {status === "loading" && (
          <span className="appear-late col-span-2 grid grid-cols-subgrid items-center">
            <span role="status" className="sr-only">
              Loading {market.symbol}
            </span>
            <Skeleton className="h-7 w-full" />
            <span className="space-y-2">
              <Skeleton className="ml-auto h-4 w-20" />
              <Skeleton className="ml-auto h-3.5 w-14" />
            </span>
          </span>
        )}
      </Link>
    </li>
  );
}

export default function Watchlist({ activeId }) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-2 px-3 pb-2 pt-1">
        <h2 id="watchlist-title" className="text-lg font-bold">
          Watchlist
        </h2>
        <span className="text-sm text-muted">Past day</span>
      </div>
      <div className="relative">
        <GlideHighlight activeKey={activeId} className="bg-raised" />
        <ul className="space-y-0.5">
          {MARKETS.map((market) => (
            <WatchlistRow key={market.id} market={market} isActive={market.id === activeId} />
          ))}
        </ul>
      </div>
    </div>
  );
}
