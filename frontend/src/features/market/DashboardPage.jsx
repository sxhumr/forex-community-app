import { useSearchParams } from "react-router-dom";
import RecentMessages from "../chat/RecentMessages";
import MarketPanel from "./MarketPanel";
import { findMarket, findRange } from "./markets";
import Watchlist from "./Watchlist";

/** Landing page after login. The market and range live in the URL. */
export default function DashboardPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const market = findMarket(searchParams.get("symbol"));
  const range = findRange(searchParams.get("range"));

  const changeRange = (value) =>
    setSearchParams({ symbol: market.id, range: value }, { replace: true });

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[100rem] px-3 py-5 sm:px-6 sm:py-6">
        <h1 className="mb-4 px-1 text-2xl font-semibold tracking-tight sm:text-3xl">Dashboard</h1>
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
          <MarketPanel market={market} range={range} onRangeChange={changeRange} />
          <div className="rounded-2xl border border-line bg-surface p-2 sm:p-3 lg:row-span-2">
            <Watchlist activeId={market.id} />
          </div>
          <RecentMessages />
        </div>
      </div>
    </div>
  );
}
