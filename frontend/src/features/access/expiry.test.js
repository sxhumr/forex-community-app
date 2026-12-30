import assert from "node:assert/strict";
import test from "node:test";
import { nextCheckDelay, withoutExpiredAccess } from "./expiry.js";

const now = Date.parse("2026-12-30T10:00:00Z");
const paid = (ms) => ({
  hasPaidAccess: true,
  isAdmin: false,
  paidUntil: new Date(now + ms).toISOString(),
});

test("access is checked again just after it ends", () => {
  assert.equal(nextCheckDelay(paid(5000), now), 6000);
  assert.equal(nextCheckDelay(paid(-5000), now), 30_000);
  assert.ok(nextCheckDelay(paid(400 * 86_400_000), now) < 2 ** 31);
});

test("free members and admins have nothing to check", () => {
  assert.equal(nextCheckDelay({ hasPaidAccess: false, isAdmin: false, paidUntil: null }, now), null);
  assert.equal(nextCheckDelay({ hasPaidAccess: true, isAdmin: true, paidUntil: null }, now), null);
});

test("without the API, access still ends on its date", () => {
  assert.equal(withoutExpiredAccess(paid(-1), now).hasPaidAccess, false);
  assert.equal(withoutExpiredAccess(paid(1), now).hasPaidAccess, true);
  const admin = { hasPaidAccess: true, isAdmin: true, paidUntil: null };
  assert.equal(withoutExpiredAccess(admin, now).hasPaidAccess, true);
});
