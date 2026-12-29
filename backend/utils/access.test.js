import assert from "node:assert/strict";
import test from "node:test";
import { extendAccess } from "./membership.js";
import { ROOM_IDS, canPost, canRead } from "./rooms.js";

const DAY = 86_400_000;
const free = { role: "user" };
const paid = { role: "user", paidUntil: new Date(Date.now() + DAY) };
const expired = { role: "user", paidUntil: new Date(Date.now() - DAY) };
const admin = { role: "admin" };

const OPEN = ["general-chat", "market-analysis", "one-on-one-request"];
const rooms = (check, user) => ROOM_IDS.filter((room) => check(user, room)).sort();

test("free and expired members only get the open rooms", () => {
  for (const user of [free, expired]) {
    assert.deepEqual(rooms(canRead, user), OPEN);
    assert.deepEqual(rooms(canPost, user), OPEN);
  }
});

test("paid members read everything but can't post in admin rooms", () => {
  assert.deepEqual(rooms(canRead, paid), [...ROOM_IDS].sort());
  assert.deepEqual(rooms(canPost, paid), [...OPEN, "private-team-updates"].sort());
});

test("admins read and post everywhere without a paid date", () => {
  assert.deepEqual(rooms(canRead, admin), [...ROOM_IDS].sort());
  assert.deepEqual(rooms(canPost, admin), [...ROOM_IDS].sort());
});

test("unknown rooms are refused, even for admins", () => {
  for (const room of ["nope", "constructor", undefined, { $ne: null }]) {
    assert.equal(canRead(admin, room), false);
    assert.equal(canPost(admin, room), false);
  }
});

test("months are added to time left, or to today when expired", () => {
  const now = new Date("2026-03-10T12:00:00Z");
  const iso = (paidUntil, months) => extendAccess(paidUntil, months, now)?.toISOString();
  assert.equal(iso(null, 1), "2026-04-10T12:00:00.000Z");
  assert.equal(iso(new Date("2026-01-01T00:00:00Z"), 3), "2026-06-10T12:00:00.000Z");
  assert.equal(iso(new Date("2026-03-31T08:00:00Z"), 1), "2026-04-30T08:00:00.000Z");
  assert.equal(iso(new Date("2026-12-31T08:00:00Z"), 12), "2027-12-31T08:00:00.000Z");
  assert.equal(extendAccess(new Date("2026-05-01"), 0, now), null);
});
