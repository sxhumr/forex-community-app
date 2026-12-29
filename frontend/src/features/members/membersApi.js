import http from "../../services/http";

/**
 * @typedef {object} Member
 * @property {string} id
 * @property {string} username
 * @property {string} email
 * @property {"user" | "admin"} role
 * @property {string | null} paidUntil  ISO 8601. May be in the past
 */

/** @returns {Promise<{ members: Member[], total: number }>} The first 50 matches */
export const fetchMembers = (search, signal) =>
  http.get("/admin/members", { params: { search }, signal }).then((response) => response.data);

/** Adds months of access, or removes it when months is 0. @returns {Promise<Member>} */
export const grantAccess = (id, months) =>
  http.patch(`/admin/members/${id}`, { months }).then((response) => response.data);
