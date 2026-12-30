import assert from "node:assert/strict";
import { test } from "node:test";
import { attachmentFromUrl } from "./message.js";
import {
  HISTORY_LIMIT,
  initialState,
  mergeHistory,
  messageReducer,
  selectRoom,
} from "./messageStore.js";

const room = "general-chat";
const at = (n) => ({ id: `m${n}`, room, createdAt: new Date(n * 1000).toISOString() });
const ids = (messages) => messages.map(({ id }) => id);

test("a refetch adds missed messages without duplicates", () => {
  assert.deepEqual(ids(mergeHistory([at(1), at(2)], [at(1), at(2), at(3)])), ["m1", "m2", "m3"]);
});

test("a refetch drops messages deleted while offline", () => {
  assert.deepEqual(ids(mergeHistory([at(1), at(2), at(3)], [at(1), at(3)])), ["m1", "m3"]);
});

test("a refetch keeps a live message that arrived mid-request", () => {
  assert.deepEqual(ids(mergeHistory([at(1), at(9)], [at(1), at(2)], ["m9"])), ["m1", "m2", "m9"]);
});

test("the newest message, or every message, can be deleted while offline", () => {
  let state = messageReducer(initialState, { type: "received", room, message: at(1) });
  state = messageReducer(state, { type: "received", room, message: at(2) });
  state = messageReducer(state, { type: "load", room });
  state = messageReducer(state, { type: "loaded", room, messages: [at(1)] });
  assert.deepEqual(ids(selectRoom(state, room).messages), ["m1"]);
  state = messageReducer(state, { type: "load", room });
  state = messageReducer(state, { type: "received", room, message: at(3) });
  state = messageReducer(state, { type: "loaded", room, messages: [] });
  assert.deepEqual(ids(selectRoom(state, room).messages), ["m3"]);
});

test("a full page of history keeps older messages", () => {
  const history = Array.from({ length: HISTORY_LIMIT }, (_, i) => at(i + 10));
  assert.equal(mergeHistory([at(1)], history).length, HISTORY_LIMIT + 1);
});

test("the same live message is only added once", () => {
  const action = { type: "received", room, message: at(1) };
  const state = messageReducer(messageReducer(initialState, action), action);
  assert.equal(selectRoom(state, room).messages.length, 1);
});

test("a message deleted mid-request does not come back", () => {
  let state = messageReducer(initialState, { type: "received", room, message: at(1) });
  state = messageReducer(state, { type: "deleted", room, id: "m1" });
  state = messageReducer(state, { type: "loaded", room, messages: [at(1)] });
  assert.deepEqual(selectRoom(state, room).messages, []);
});

test("a failed refresh keeps loaded messages on screen", () => {
  let state = messageReducer(initialState, { type: "loaded", room, messages: [at(1)] });
  state = messageReducer(state, { type: "failed", room });
  assert.equal(selectRoom(state, room).status, "ready");
  assert.equal(selectRoom(state, room).isStale, true);
  state = messageReducer(state, { type: "load", room });
  assert.equal(selectRoom(state, room).isStale, false);
});

test("a refused room keeps no messages", () => {
  let state = messageReducer(initialState, { type: "loaded", room, messages: [at(1)] });
  state = messageReducer(state, { type: "refused", room });
  assert.deepEqual(selectRoom(state, room).messages, []);
  assert.equal(selectRoom(state, room).status, "refused");
});

test("attachments are recognised, and unsafe links ignored", () => {
  assert.equal(attachmentFromUrl("https://x.test/a.png?s=1").kind, "image");
  assert.equal(attachmentFromUrl("https://x.test/a%20b.pdf").name, "a b.pdf");
  assert.equal(attachmentFromUrl("javascript:alert(1)"), null);
  assert.equal(attachmentFromUrl(null), null);
});
