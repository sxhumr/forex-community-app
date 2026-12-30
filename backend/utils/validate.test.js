import assert from "node:assert/strict";
import test from "node:test";
import { networkOf } from "./attempts.js";
import { createRateLimit } from "./rateLimit.js";
import { MAX_MESSAGE_LENGTH, parseEndDate, parseMessage, registrationError, textFields } from "./validate.js";

test("fields that are missing or not text become empty", () => {
  const empty = { email: "", password: "" };
  for (const body of [undefined, null, "text", { email: { $ne: null }, password: ["a"] }]) {
    assert.deepEqual(textFields(body, ["email", "password"]), empty);
  }
});

test("registration needs a real email and a long enough password", () => {
  const good = { username: "ada", email: "ada@example.com", password: "12345678" };
  assert.equal(registrationError(good), null);
  for (const email of ["ada", "ada@example", "a da@example.com", "ada@@example.com", "ada@example..com"]) {
    assert.match(registrationError({ ...good, email }), /email/);
  }
  assert.match(registrationError({ ...good, password: "1234567" }), /at least 8/);
  assert.match(registrationError({ ...good, username: "a".repeat(51) }), /Username/);
  assert.match(registrationError({ ...good, username: "" }), /required/);
});

test("only complete, short enough text messages are accepted", () => {
  assert.deepEqual(parseMessage({ room: "general-chat", text: " hi ", extra: 1 }), {
    room: "general-chat",
    text: "hi",
  });
  assert.ok(parseMessage({ room: "a", text: "x".repeat(MAX_MESSAGE_LENGTH), mediaUrl: null }));
  for (const payload of [
    undefined,
    null,
    {},
    { room: "a", text: "  " },
    { room: "a", text: { a: 1 } },
    { room: "a", text: "x".repeat(MAX_MESSAGE_LENGTH + 1) },
    { room: "a", text: "x", mediaUrl: "https://example.com/a.png" },
  ]) {
    assert.equal(parseMessage(payload), null);
  }
});

test("end dates are ISO text or null", () => {
  assert.equal(parseEndDate(null), null);
  assert.equal(parseEndDate("2027-01-31T10:00:00.123Z").getTime(), Date.UTC(2027, 0, 31, 10, 0, 0, 123));
  for (const value of [undefined, "", "soon", 5, {}, { $ne: null }]) {
    assert.equal(parseEndDate(value), undefined);
  }
});

test("rate limit counts each key alone and recovers after the window", () => {
  const limit = createRateLimit({ max: 2, windowMs: 100 });
  assert.deepEqual([0, 10, 20].map((now) => limit.take("a", now)), [true, true, false]);
  assert.equal(limit.take("b", 20), true);
  assert.equal(limit.take("a", 100), true);
  assert.equal(limit.take("a", 105), false);
  limit.prune(1000);
  assert.equal(limit.take("a", 1000), true);
});

test("addresses in the same IPv6 network count as one", () => {
  assert.equal(networkOf("203.0.113.7"), "203.0.113.7");
  assert.equal(networkOf("::ffff:203.0.113.7"), "203.0.113.7");
  assert.equal(networkOf("2001:db8::1"), "2001:db8:0:0");
  assert.equal(networkOf("2001:0db8:0:0:9:8:7:6"), "2001:db8:0:0");
  assert.equal(networkOf("::1"), "0:0:0:0");
  assert.equal(networkOf(undefined), "");
});
