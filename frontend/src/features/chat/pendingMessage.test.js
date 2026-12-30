import assert from "node:assert/strict";
import test from "node:test";
import { UNCONFIRMED, createPendingMessages } from "./pendingMessage.js";

const sent = { room: "general-chat", text: "hello" };
const saved = { ...sent, id: "m1", authorId: "me" };
const isWaiting = async (result) => (await Promise.race([result, Promise.resolve("waiting")])) === "waiting";

test("the API's reply settles a message", async () => {
  const pending = createPendingMessages("me", 1000);
  const first = pending.add(sent);
  first.confirm("m1");
  assert.equal(await first.result, null);

  const second = pending.add(sent);
  second.refuse("Too fast");
  assert.equal(await second.result, "Too fast");
});

test("a live message confirms only the same text, room and author", async () => {
  const pending = createPendingMessages("me", 1000);
  const { result } = pending.add(sent);
  pending.received({ ...saved, authorId: "someone" });
  pending.received({ ...saved, room: "market-analysis" });
  pending.received({ ...saved, text: "other" });
  assert.ok(await isWaiting(result));
  pending.received(saved);
  assert.equal(await result, null);
});

test("one saved message confirms one sent message", async () => {
  const pending = createPendingMessages("me", 50);
  const first = pending.add(sent);
  const second = pending.add(sent);
  first.confirm("m1");
  pending.received(saved);
  assert.equal(await first.result, null);
  assert.equal(await second.result, UNCONFIRMED);
});

test("history confirms a message, but not with one that was already there", async () => {
  const pending = createPendingMessages("me", 1000);
  const { result } = pending.add({ ...sent, knownIds: new Set(["m1"]) });
  pending.received(saved, { isHistory: true });
  assert.ok(await isWaiting(result));
  pending.received({ ...saved, id: "m2" }, { isHistory: true });
  assert.equal(await result, null);
});

test("history can't confirm a message sent before the room loaded", async () => {
  const pending = createPendingMessages("me", 5);
  const { result } = pending.add({ ...sent, knownIds: null });
  pending.received(saved, { isHistory: true });
  assert.equal(await result, UNCONFIRMED);
});
