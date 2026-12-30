import express from "express";
import axios from "axios";
import NodeCache from "node-cache";
import { createRateLimit } from "../utils/rateLimit.js";

const router = express.Router();

// Only these markets can be requested, so nobody can drain the Twelve Data quota
const SYMBOLS = {
  EURUSD: "EUR/USD",
  GBPUSD: "GBP/USD",
  USDJPY: "USD/JPY",
  XAUUSD: "XAU/USD",
  BTCUSD: "BTC/USD",
  ETHUSD: "ETH/USD",
};

const MINUTE = 60;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

// `ttl` keeps six symbols across all ranges at about 624 requests a day while
// one cache serves everyone. The free plan allows 800 a day and 8 a minute.
const RANGES = {
  "1D": { interval: "15min", outputsize: 97, span: DAY, ttl: 20 * MINUTE },
  "1W": { interval: "1h", outputsize: 169, span: 7 * DAY, ttl: HOUR },
  "1M": { interval: "4h", outputsize: 187, span: 31 * DAY, ttl: 4 * HOUR },
  "1Y": { interval: "1day", outputsize: 366, span: 365 * DAY, ttl: 12 * HOUR },
};

const RETRY_AFTER_ERROR = MINUTE;
const FAILED_FOR = 30; // Doesn't ask again for a series that just failed

// Per running copy of the API. If several use up the plan together, Twelve Data
// refuses, which is handled like any other failure.
const upstreamLimit = createRateLimit({ max: 8, windowMs: MINUTE * 1000 });

const fresh = new NodeCache();
const failed = new NodeCache();
const lastGood = new Map(); // Served when Twelve Data fails or the quota runs out
const pending = new Map(); // Shares one upstream request between simultaneous callers

const toSeconds = (datetime) =>
  Date.parse(datetime.length > 10 ? `${datetime.replace(" ", "T")}Z` : datetime) / 1000;

async function fetchSeries(symbol, { interval, outputsize, span }) {
  if (!upstreamLimit.take("twelvedata")) throw new Error("Per-minute limit reached");
  const { data } = await axios.get("https://api.twelvedata.com/time_series", {
    params: { symbol, interval, outputsize, timezone: "UTC" },
    headers: { Authorization: `apikey ${process.env.FOREX_API_KEY}` },
    timeout: 6000,
  });
  // Twelve Data can report errors with a 200 status
  if (data.status === "error" || !data.values?.length) {
    throw new Error(data.message || "No prices returned");
  }
  const oldest = toSeconds(data.values[0].datetime) - span;
  return {
    meta: data.meta,
    values: data.values.filter(({ datetime }) => toSeconds(datetime) >= oldest),
    fetchedAt: new Date().toISOString(),
  };
}

function loadSeries(key, symbol, range) {
  if (!pending.has(key)) {
    const request = fetchSeries(symbol, range)
      .then((series) => {
        fresh.set(key, series, range.ttl);
        lastGood.set(key, series);
        return series;
      })
      .catch((err) => {
        // Axios errors carry the request headers, so only log the message
        console.error(`Market data error for ${key}:`, err.response?.data?.message || err.message);
        failed.set(key, true, FAILED_FOR);
        throw err;
      })
      .finally(() => pending.delete(key));
    pending.set(key, request);
  }
  return pending.get(key);
}

// Vercel's CDN shares this between visitors. It skips requests that carry an
// Authorization header, so the client must not send one here.
function sendSeries(res, series, maxAge) {
  res.set("Cache-Control", `public, max-age=${MINUTE}`);
  res.set("Vercel-CDN-Cache-Control", `max-age=${Math.max(Math.round(maxAge), 1)}`);
  res.json(series);
}

// GET /api/market/pair?symbol=EURUSD&range=1D
router.get("/pair", async (req, res) => {
  const symbolId = String(req.query.symbol || "EURUSD").toUpperCase().replace("/", "");
  const rangeId = String(req.query.range || "1D").toUpperCase();
  if (!Object.hasOwn(SYMBOLS, symbolId) || !Object.hasOwn(RANGES, rangeId)) {
    return res.status(400).json({ message: "Unknown symbol or range" });
  }

  const range = RANGES[rangeId];
  const key = `${symbolId}:${rangeId}`;
  const cached = fresh.get(key);
  if (cached) {
    return sendSeries(res, cached, (fresh.getTtl(key) - Date.now()) / 1000);
  }

  try {
    if (failed.has(key)) throw new Error("Failed a moment ago");
    return sendSeries(res, await loadSeries(key, SYMBOLS[symbolId], range), range.ttl);
  } catch {
    if (lastGood.has(key)) return sendSeries(res, lastGood.get(key), RETRY_AFTER_ERROR);
    res.set("Cache-Control", "no-store");
    return res.status(503).json({ message: "Prices aren't available right now" });
  }
});

export default router;
