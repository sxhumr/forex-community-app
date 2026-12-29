import { useSearchParams } from "react-router-dom";
import Card from "../../components/ui/Card";
import PageHeader from "../../components/ui/PageHeader";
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
      <div className="mx-auto max-w-[100rem] px-3 py-6 sm:px-6 sm:py-8">
        <PageHeader title="Dashboard" />
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:grid-rows-[auto_1fr]">
          <MarketPanel market={market} range={range} onRangeChange={changeRange} />
          <Card aria-labelledby="watchlist-title" className="p-2 sm:p-3 lg:row-span-2">
            <Watchlist activeId={market.id} />
          </Card>
          <RecentMessages />
        </div>
      </div>
    </div>
  );
}
