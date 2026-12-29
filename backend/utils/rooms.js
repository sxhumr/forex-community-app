/**
 * Every chat room and who can use it. This is the only list of rooms on the API.
 * `paid`: only paid members and admins can read. `adminPosts`: only admins can post.
 */
const ROOMS = {
  "general-chat": {},
  "market-analysis": {},
  "private-team-updates": { paid: true },
  "live-signals": { paid: true, adminPosts: true },
  "one-on-one-request": {},
  "full-trading-course": { paid: true, adminPosts: true },
};

export const ROOM_IDS = Object.keys(ROOMS);

export const isRoom = (room) => ROOM_IDS.includes(room);

export const isAdmin = (user) => user.role === "admin";

/** @param {{ role: string, paidUntil?: Date | null }} user  From the database, not the token */
export const hasPaidAccess = (user, now = Date.now()) =>
  isAdmin(user) || (user.paidUntil ? user.paidUntil.getTime() > now : false);

export const canRead = (user, room) =>
  isRoom(room) && (!ROOMS[room].paid || hasPaidAccess(user));

export const canPost = (user, room) =>
  canRead(user, room) && (!ROOMS[room].adminPosts || isAdmin(user));
