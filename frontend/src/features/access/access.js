import { createContext, useContext } from "react";

/**
 * What the current user can use. This only decides what to show: the API
 * checks access on every request.
 *
 * @typedef {object} Access
 * @property {"loading" | "ready" | "error"} status
 * @property {boolean} isAdmin
 * @property {boolean} hasPaidAccess  Always true for admins
 * @property {string | null} paidUntil  ISO 8601. May be in the past
 * @property {boolean} isRefreshing
 * @property {() => void} refresh
 */

export const AccessContext = createContext(null);

/** @returns {Access} */
export const useAccess = () => useContext(AccessContext);
