import assert from "node:assert/strict";
import { test } from "node:test";
import { sparklinePath, summarise, toPoints } from "./series.js";

const value = (datetime, open, high, low, close) => ({ datetime, open, high, low, close });

test("prices become oldest-first numbers with UTC times", () => {
  const points = toPoints([
    value("2026-12-30 06:45:00", "2", "3", "1", "2.5"),
    value("2026-12-30 06:30:00", "1", "2", "1", "2"),
  ]);
  assert.deepEqual(
    points.map((point) => point.close),
    [2, 2.5]
  );
  assert.equal(points[1].time, Date.UTC(2026, 11, 30, 6, 45) / 1000);
});

test("daily prices without a time are read as UTC midnight", () => {
  const [point] = toPoints([value("2026-12-30", "1", "1", "1", "1")]);
  assert.equal(point.time, Date.UTC(2026, 11, 30) / 1000);
});

test("the summary covers the whole series", () => {
  const summary = summarise([
    { open: 100, high: 130, low: 95, close: 120 },
    { open: 120, high: 125, low: 80, close: 110 },
  ]);
  assert.deepEqual(summary, { open: 100, close: 110, high: 130, low: 80, changePercent: 10 });
});

test("a flat sparkline has no invalid numbers", () => {
  assert.equal(sparklinePath([{ close: 5 }, { close: 5 }], 10, 4), "M0.0 4.0L10.0 4.0");
  assert.equal(sparklinePath([{ close: 5 }], 10, 4), "M0.0 4.0");
});
