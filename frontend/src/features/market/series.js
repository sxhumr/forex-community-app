/**
 * @typedef {object} PricePoint
 * @property {number} time  Unix seconds
 * @property {number} open
 * @property {number} high
 * @property {number} low
 * @property {number} close
 */

// The API sends UTC without a zone, and only a date for daily prices
const toUnixSeconds = (datetime) =>
  Date.parse(datetime.length > 10 ? `${datetime.replace(" ", "T")}Z` : datetime) / 1000;

/** Converts the API's newest-first strings to oldest-first numbers. */
export const toPoints = (values) =>
  values
    .map(({ datetime, open, high, low, close }) => ({
      time: toUnixSeconds(datetime),
      open: Number(open),
      high: Number(high),
      low: Number(low),
      close: Number(close),
    }))
    .reverse();

/** Headline figures for a non-empty series. */
export function summarise(points) {
  const { open } = points[0];
  const { close } = points.at(-1);
  return {
    open,
    close,
    high: Math.max(...points.map((point) => point.high)),
    low: Math.min(...points.map((point) => point.low)),
    changePercent: ((close - open) / open) * 100,
  };
}

export const formatPrice = (value, digits) =>
  value.toLocaleString(undefined, { minimumFractionDigits: digits, maximumFractionDigits: digits });

export const formatPercent = (value) =>
  `${value.toLocaleString(undefined, {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    signDisplay: "exceptZero",
  })}%`;

/** SVG path for a sparkline that fills a width by height box. */
export function sparklinePath(points, width, height) {
  const closes = points.map((point) => point.close);
  const low = Math.min(...closes);
  const span = Math.max(...closes) - low || 1;
  const step = width / Math.max(closes.length - 1, 1);
  return closes
    .map((close, i) => {
      const y = height - ((close - low) / span) * height;
      return `${i ? "L" : "M"}${(i * step).toFixed(1)} ${y.toFixed(1)}`;
    })
    .join("");
}
