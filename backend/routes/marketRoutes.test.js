import assert from "node:assert/strict";
import test from "node:test";
import axios from "axios";
import express from "express";
import marketRoutes from "./marketRoutes.js";

const PAIRS = ["EURUSD", "GBPUSD", "USDJPY", "XAUUSD", "BTCUSD", "ETHUSD"];

test("asks for at most 8 series a minute, and doesn't repeat one that just failed", async (t) => {
  let asked = 0;
  let isDown = true;
  t.mock.method(console, "error", () => {});
  t.mock.method(axios, "get", async () => {
    asked += 1;
    if (isDown) throw new Error("down");
    return { data: { meta: {}, values: [{ datetime: "2026-12-30", close: "1" }] } };
  });
  const server = express().use(marketRoutes).listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once("listening", resolve));
  const status = async (symbol, range) =>
    (await fetch(`http://localhost:${server.address().port}/pair?symbol=${symbol}&range=${range}`)).status;

  assert.deepEqual([await status("EURUSD", "1D"), await status("EURUSD", "1D")], [503, 503]);
  assert.equal(asked, 1);

  isDown = false;
  const statuses = [];
  for (const symbol of PAIRS) statuses.push(await status(symbol, "1W"));
  assert.deepEqual(new Set(statuses), new Set([200]));
  assert.equal(await status("EURUSD", "1Y"), 200);
  assert.equal(await status("GBPUSD", "1Y"), 503);
  assert.equal(await status("EURUSD", "1W"), 200); // Still cached
  assert.equal(asked, 8);
});
