const CLOCK_ALLOWANCE_MS = 1000;
const RECHECK_MS = 30_000;
const MAX_TIMEOUT_MS = 2 ** 31 - 1; // Longer timers fire immediately

/** Paid access that has an end date. Admins don't need one. */
const canExpire = ({ hasPaidAccess, isAdmin }) => hasPaidAccess && !isAdmin;

/** When to ask the API again, or null when access can't run out. */
export function nextCheckDelay(access, now = Date.now()) {
  if (!canExpire(access)) return null;
  const left = Date.parse(access.paidUntil) - now;
  // Past the date but the API still allows it, so this device's clock is fast
  if (left <= 0) return RECHECK_MS;
  return Math.min(left + CLOCK_ALLOWANCE_MS, MAX_TIMEOUT_MS);
}

/** What we know when the API can't be reached: the last answer, unless it has run out. */
export function withoutExpiredAccess(access, now = Date.now()) {
  const hasExpired = canExpire(access) && Date.parse(access.paidUntil) <= now;
  return hasExpired ? { ...access, hasPaidAccess: false } : { ...access };
}
