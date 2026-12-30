import { lazy, Suspense } from "react";
import Handoff from "../../components/ui/Handoff";
import { PlotSkeleton } from "./MarketSkeleton";
import PriceTable from "./PriceTable";

// Loads the chart library separately from the rest of the dashboard
const PriceChart = lazy(() => import("./PriceChart"));

/** The prices as a line, candles or a table. */
export default function PricePlot({ view, ...props }) {
  if (view === "table") return <PriceTable {...props} />;
  return (
    <Suspense fallback={<Handoff isLoading label="chart" skeleton={<PlotSkeleton />} />}>
      <PriceChart type={view} {...props} />
    </Suspense>
  );
}
