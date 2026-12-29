import assert from "node:assert/strict";
import test from "node:test";
import { initials } from "./initials.js";

test("one name gives one letter, and full names give two", () => {
  assert.equal(initials("sohumr1"), "S");
  assert.equal(initials("ada lovelace"), "AL");
  assert.equal(initials("  Mary Jane Watson "), "MW");
});

test("handles accents, emoji and empty names", () => {
  assert.equal(initials("élodie"), "É");
  assert.equal(initials("🚀rocket"), "🚀");
  assert.equal(initials("  "), "?");
});
