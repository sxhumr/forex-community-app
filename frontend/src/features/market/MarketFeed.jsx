import Button from "../../components/ui/Button";
import { useMarketData } from "./useMarketData";

export default function MarketFeed() {
  const { status, prices, retry } = useMarketData("EURUSD");

  return (
    <section
      aria-labelledby="market-title"
      className="max-h-44 shrink-0 overflow-y-auto border-b border-line bg-surface p-4 xl:max-h-none xl:w-72 xl:border-b-0 xl:border-l"
    >
      <h3 id="market-title" className="font-semibold">
        EUR/USD
      </h3>
      {status === "loading" && (
        <p role="status" className="mt-2 text-sm text-muted">
          Loading prices…
        </p>
      )}
      {status === "error" && (
        <div role="alert" className="mt-2 flex flex-wrap items-center gap-3 text-sm">
          <span className="text-danger">Prices aren&apos;t available right now.</span>
          <Button variant="secondary" size="sm" onClick={retry}>
            Try again
          </Button>
        </div>
      )}
      {status === "ready" && prices.length === 0 && (
        <p className="mt-2 text-sm text-muted">No recent prices.</p>
      )}
      {prices.length > 0 && (
        <table className="mt-2 w-full text-sm tabular-nums">
          <thead className="text-left text-muted">
            <tr>
              <th className="py-1 font-medium">Time</th>
              <th className="py-1 text-right font-medium">Close</th>
            </tr>
          </thead>
          <tbody>
            {prices.map(({ datetime, close }) => (
              <tr key={datetime}>
                <td className="py-1">{datetime}</td>
                <td className="py-1 text-right">{close}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}
