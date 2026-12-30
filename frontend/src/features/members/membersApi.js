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

/**
 * Adds months of access, or removes it when months is 0. The API refuses with a
 * 409 and the current member if their end date is no longer the one shown.
 * @param {Member} member  As shown to the admin
 * @returns {Promise<Member>}
 */
export const grantAccess = ({ id, paidUntil }, months) =>
  http.patch(`/admin/members/${id}`, { months, paidUntil }).then((response) => response.data);

/** The up-to-date member from a refused grant, if there is one. */
export const currentMember = (error) => error.response?.data?.member;
