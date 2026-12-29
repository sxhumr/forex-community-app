import { Link } from "react-router-dom";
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
        className={`grid min-h-16 grid-cols-[minmax(0,1fr)_4.5rem_6rem] items-center gap-3 rounded-xl px-3 py-2 transition-colors hover:bg-raised ${
          isActive ? "bg-raised" : ""
        }`}
      >
        <span className="min-w-0">
          <span className="block font-medium">{market.symbol}</span>
          <span className="block truncate text-sm text-muted">{market.name}</span>
        </span>

        {summary && (
          <>
            <svg
              aria-hidden="true"
              viewBox={`0 -2 ${SPARK_WIDTH} ${SPARK_HEIGHT + 4}`}
              className="h-8 w-full text-control"
            >
              <path
                d={sparklinePath(series.points, SPARK_WIDTH, SPARK_HEIGHT)}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
            </svg>
            <span className="text-right">
              <span className="block tabular-nums">{formatPrice(summary.close, market.digits)}</span>
              <Change percent={summary.changePercent} className="text-sm" />
            </span>
          </>
        )}
        {status === "error" && (
          <span className="col-span-2 text-right text-sm text-muted">Unavailable</span>
        )}
        {status === "loading" && (
          <span className="col-span-2 h-8 animate-pulse rounded-lg bg-raised">
            <span className="sr-only">Loading</span>
          </span>
        )}
      </Link>
    </li>
  );
}

export default function Watchlist({ activeId }) {
  return (
    <section aria-labelledby="watchlist-title">
      <div className="flex items-baseline justify-between gap-2 px-3 pb-2 pt-1">
        <h2 id="watchlist-title" className="font-semibold">
          Watchlist
        </h2>
        <span className="text-sm text-muted">Past day</span>
      </div>
      <ul className="space-y-0.5">
        {MARKETS.map((market) => (
          <WatchlistRow key={market.id} market={market} isActive={market.id === activeId} />
        ))}
      </ul>
    </section>
  );
}
