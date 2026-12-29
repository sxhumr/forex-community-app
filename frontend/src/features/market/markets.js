/** Ids must match SYMBOLS in the API's market route. */
export const MARKETS = [
  { id: "EURUSD", name: "Euro / US dollar", symbol: "EUR/USD", digits: 5 },
  { id: "GBPUSD", name: "Pound / US dollar", symbol: "GBP/USD", digits: 5 },
  { id: "USDJPY", name: "US dollar / Yen", symbol: "USD/JPY", digits: 3 },
  { id: "XAUUSD", name: "Gold", symbol: "XAU/USD", digits: 2 },
  { id: "BTCUSD", name: "Bitcoin", symbol: "BTC/USD", digits: 2 },
  { id: "ETHUSD", name: "Ethereum", symbol: "ETH/USD", digits: 2 },
];

/** Values must match RANGES in the API's market route. */
export const RANGES = [
  { value: "1D", label: "1D", description: "Past day" },
  { value: "1W", label: "1W", description: "Past week" },
  { value: "1M", label: "1M", description: "Past month" },
  { value: "1Y", label: "1Y", description: "Past year", isDaily: true },
];

export const findMarket = (id) => MARKETS.find((market) => market.id === id) ?? MARKETS[0];
export const findRange = (value) => RANGES.find((range) => range.value === value) ?? RANGES[0];
