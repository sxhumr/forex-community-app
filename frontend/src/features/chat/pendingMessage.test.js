import assert from "node:assert/strict";
import test from "node:test";
import { createPendingMessage } from "./pendingMessage.js";

const sent = { room: "general-chat", text: "hello" };

test("confirms only when the same message comes back from the same user", async () => {
  const pending = createPendingMessage("me", 1000);
  let result;
  const waiting = pending.wait(sent).then((value) => (result = value));

  pending.received({ ...sent, authorId: "someone" });
  pending.received({ ...sent, authorId: "me", room: "market-analysis" });
  pending.received({ ...sent, authorId: "me", text: "other" });
  await Promise.resolve();
  assert.equal(result, undefined);

  pending.received({ ...sent, authorId: "me" });
  await waiting;
  assert.equal(result, true);
});

test("gives up after the timeout", async () => {
  assert.equal(await createPendingMessage("me", 5).wait(sent), false);
});
