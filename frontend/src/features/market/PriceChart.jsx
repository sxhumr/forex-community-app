import { useEffect, useRef, useState } from "react";
import {
  AreaSeries,
  CandlestickSeries,
  CrosshairMode,
  TickMarkType,
  createChart,
} from "lightweight-charts";
import { tokenColor, useTheme } from "../../app/theme/theme";
import { formatPrice } from "./series";
import { pointTimeFormatter, timeFormatter } from "./time";

const TICK_FORMATS = {
  [TickMarkType.Year]: { year: "numeric" },
  [TickMarkType.Month]: { month: "short" },
  [TickMarkType.DayOfMonth]: { month: "short", day: "numeric" },
};
const TICK_TIME = { hour: "2-digit", minute: "2-digit" };

const chartOptions = (isDaily) => ({
  autoSize: true,
  layout: {
    background: { color: "transparent" },
    textColor: tokenColor("muted"),
    fontFamily: getComputedStyle(document.body).fontFamily,
  },
  grid: { vertLines: { visible: false }, horzLines: { color: tokenColor("line") } },
  rightPriceScale: { borderVisible: false },
  timeScale: {
    borderVisible: false,
    timeVisible: !isDaily,
    fixLeftEdge: true,
    fixRightEdge: true,
    lockVisibleTimeRangeOnResize: true,
    tickMarkFormatter: (time, type) => timeFormatter(TICK_FORMATS[type] ?? TICK_TIME, isDaily)(time),
  },
  crosshair: {
    mode: CrosshairMode.Magnet,
    vertLine: { color: tokenColor("control"), labelVisible: false },
    horzLine: { visible: false, labelVisible: false },
  },
  // The chart always shows the whole range, and never traps page scrolling
  handleScroll: false,
  handleScale: false,
});

function addSeries(chart, type, digits) {
  const priceFormat = { type: "price", precision: digits, minMove: 10 ** -digits };
  if (type === "line") {
    return chart.addSeries(AreaSeries, {
      priceFormat,
      lineWidth: 2,
      lineColor: tokenColor("accent"),
      topColor: tokenColor("accent", 0.16),
      bottomColor: tokenColor("accent", 0),
      priceLineVisible: false,
    });
  }
  // Rising candles are hollow, so direction doesn't rely on red and green
  return chart.addSeries(CandlestickSeries, {
    priceFormat,
    upColor: tokenColor("surface"),
    borderUpColor: tokenColor("accent"),
    wickUpColor: tokenColor("accent"),
    downColor: tokenColor("danger"),
    borderDownColor: tokenColor("danger"),
    wickDownColor: tokenColor("danger"),
    priceLineVisible: false,
  });
}

function Readout({ point, digits, isDaily }) {
  const values = [
    ["Open", point.open],
    ["High", point.high],
    ["Low", point.low],
    ["Close", point.close],
  ];

  return (
    <dl className="flex min-h-11 flex-wrap content-start gap-x-4 gap-y-0.5 text-sm tabular-nums sm:min-h-8">
      <div>
        <dt className="sr-only">Time</dt>
        <dd className="text-muted">{pointTimeFormatter(isDaily)(point.time)}</dd>
      </div>
      {values.map(([label, value]) => (
        <div key={label} className="flex gap-1.5">
          <dt className="text-muted">{label}</dt>
          <dd>{formatPrice(value, digits)}</dd>
        </div>
      ))}
    </dl>
  );
}

/**
 * Line or candlestick chart. The readout follows the pointer, and otherwise
 * shows the latest price. PriceTable has the same data as text.
 * @param {{ points: import("./series").PricePoint[], type: "line" | "candles" }} props
 */
export default function PriceChart({ points, type, digits, isDaily, label }) {
  const containerRef = useRef(null);
  const [hovered, setHovered] = useState(null);
  const { theme } = useTheme();

  // Rebuilt when the theme changes too, because canvas colours are read here
  useEffect(() => {
    const chart = createChart(containerRef.current, chartOptions(isDaily));
    const series = addSeries(chart, type, digits);
    series.setData(
      type === "line" ? points.map(({ time, close }) => ({ time, value: close })) : points
    );
    chart.timeScale().fitContent();

    const byTime = new Map(points.map((point) => [point.time, point]));
    chart.subscribeCrosshairMove(({ time }) => setHovered(byTime.get(time) ?? null));

    return () => {
      chart.remove();
      setHovered(null);
    };
  }, [points, type, digits, isDaily, theme]);

  return (
    <div>
      <Readout point={hovered ?? points.at(-1)} digits={digits} isDaily={isDaily} />
      <div ref={containerRef} role="img" aria-label={label} className="h-64 sm:h-80 2xl:h-96" />
    </div>
  );
}
