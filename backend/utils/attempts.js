import { createHash } from "node:crypto";
import { isIPv6 } from "node:net";
import Attempt from "../models/attempt.js";

const MINUTE = 60_000;
const DUPLICATE_KEY = 11000;

/**
 * `perAddress` is wider than `perAccount`, because people can share an address.
 * They live in the database, so they hold across every running copy of the API.
 */
export const LIMITS = {
  login: { perAccount: 10, perAddress: 50, windowMs: 15 * MINUTE },
  register: { perAddress: 10, windowMs: 60 * MINUTE },
  verifyOtp: { perAccount: 10, perAddress: 50, windowMs: 15 * MINUTE },
};

/** One IPv6 customer usually has a whole /64, so count that as one address. */
export function networkOf(ip = "") {
  if (!isIPv6(ip)) return ip;
  if (ip.includes(".")) return ip.slice(ip.lastIndexOf(":") + 1); // IPv4 inside IPv6
  const [head, tail] = ip.split("::").map((part) => part.split(":").filter(Boolean));
  const groups = tail ? [...head, ...Array(8 - head.length - tail.length).fill("0"), ...tail] : head;
  return groups
    .slice(0, 4)
    .map((group) => parseInt(group, 16).toString(16))
    .join(":");
}

const hash = (parts) => createHash("sha256").update(JSON.stringify(parts)).digest("hex");

/** Adds one and returns the count. Atomic, so simultaneous attempts all count. */
async function countAttempt(id, windowMs) {
  const now = new Date();
  const isCurrent = { $gt: ["$expiresAt", now] };
  const update = [
    {
      $set: {
        count: { $cond: [isCurrent, { $add: ["$count", 1] }, 1] },
        expiresAt: { $cond: [isCurrent, "$expiresAt", new Date(now.getTime() + windowMs)] },
      },
    },
  ];
  const save = () =>
    Attempt.findOneAndUpdate({ _id: id }, update, {
      upsert: true,
      returnDocument: "after",
      updatePipeline: true,
    }).lean();

  try {
    return (await save()).count;
  } catch (err) {
    if (err.code !== DUPLICATE_KEY) throw err;
    return (await save()).count; // Another request created it first
  }
}

/**
 * Counts an attempt before it is checked, so sending many at once doesn't help.
 * @param {keyof typeof LIMITS} action
 * @param {{ ip: string, account?: string }} who
 * @returns {Promise<{ isAllowed: boolean, forgive: () => Promise<void> }>}
 *   Call `forgive` after a success, so only failures use up the limit
 */
export async function takeAttempt(action, { ip, account }) {
  const { perAccount, perAddress, windowMs } = LIMITS[action];
  const address = networkOf(ip);
  const addressId = hash([action, address]);
  const accountId = perAccount && hash([action, address, account]);

  const [addressCount, accountCount] = await Promise.all([
    countAttempt(addressId, windowMs),
    accountId ? countAttempt(accountId, windowMs) : 0,
  ]);

  return {
    isAllowed: addressCount <= perAddress && (!accountId || accountCount <= perAccount),
    async forgive() {
      await Promise.all([
        Attempt.updateOne({ _id: addressId }, { $inc: { count: -1 } }),
        accountId && Attempt.deleteOne({ _id: accountId }),
      ]);
    },
  };
}
