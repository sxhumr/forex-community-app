import axios from "axios";
import { API_URL } from "../../services/config";
import { toPoints } from "./series";

const KEEP_FOR = 5 * 60 * 1000;
const cache = new Map();

/**
 * Prices are public and shared through Vercel's CDN, which skips requests with
 * an Authorization header. So this doesn't use the signed-in HTTP client.
 */
async function request(marketId, range) {
  const { data } = await axios.get(`${API_URL}/api/market/pair`, {
    params: { symbol: marketId, range },
    timeout: 10_000,
  });
  return { marketId, points: toPoints(data.values), fetchedAt: data.fetchedAt };
}

/** Loads a price series, sharing one request between components. */
export function fetchSeries(marketId, range) {
  const key = `${marketId}:${range}`;
  const cached = cache.get(key);
  if (cached && Date.now() - cached.at < KEEP_FOR) return cached.promise;

  const promise = request(marketId, range);
  cache.set(key, { promise, at: Date.now() });
  promise.catch(() => cache.delete(key));
  return promise;
}
