# Market data

Prices come from [Twelve Data](https://twelvedata.com) through `GET /api/market/pair?symbol=EURUSD&range=1D`. The key stays on the API as `FOREX_API_KEY`.

- **Markets:** EURUSD, GBPUSD, USDJPY, XAUUSD, BTCUSD, ETHUSD. To add one, edit `SYMBOLS` in `backend/routes/marketRoutes.js` and `MARKETS` in `frontend/src/features/market/markets.js`.
- **Ranges:** `1D`, `1W`, `1M`, `1Y`. Without a range, the API returns `1D`.

## Staying inside the quota

The free plan allows 8 requests a minute and 800 a day. Each price series is one request.

- Unknown markets and ranges are refused, so nobody can use up the quota with other symbols.
- Series are cached for 20 minutes (`1D`), 1 hour (`1W`), 4 hours (`1M`) or 12 hours (`1Y`). That is at most about 624 requests a day while one cache serves everyone.
- Vercel's CDN shares the cache between visitors. It works per region and skips requests with an `Authorization` header, so `marketApi.js` sends none.
- Each running copy of the API makes at most 8 requests a minute, and waits 30 seconds before repeating one that failed. Several copies together can still pass 8, and Twelve Data then refuses.
- An open dashboard checks for new prices every minute, but only asks the API when its copy is over 5 minutes old.
- If Twelve Data fails, the API serves its last good copy when it has one.

Adding a market costs up to 104 more requests a day, so a seventh would use nearly all of the quota.

Check that your Twelve Data plan allows showing prices to your members before you launch.
