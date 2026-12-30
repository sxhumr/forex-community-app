/** Lengths an admin can grant, in months. 0 removes access. Also in the front end's MemberRow.jsx. */
export const GRANT_MONTHS = [0, 1, 3, 12];

function addMonths(date, months) {
  const result = new Date(date);
  const day = result.getUTCDate();
  result.setUTCDate(1);
  result.setUTCMonth(result.getUTCMonth() + months);
  const lastDay = new Date(
    Date.UTC(result.getUTCFullYear(), result.getUTCMonth() + 1, 0)
  ).getUTCDate();
  result.setUTCDate(Math.min(day, lastDay)); // 31 Jan plus a month is 28 Feb
  return result;
}

/** The new end date. Extra months are added to any time the member has left. */
export function extendAccess(paidUntil, months, now = new Date()) {
  if (months === 0) return null;
  return addMonths(paidUntil && paidUntil > now ? paidUntil : now, months);
}
