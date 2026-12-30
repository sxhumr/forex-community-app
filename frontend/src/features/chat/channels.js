/**
 * Ids and access must match ROOMS in the API's utils/rooms.js, which enforces them.
 * `isPaid`: only paid members can open it, inside ProtectedContent.
 * `adminPosts`: only admins can post.
 * `note`: shown under the name.
 * `holdToView`: blurred on touch screens until a finger is held down.
 */
export const CHANNELS = [
  { id: "general-chat", name: "General chat" },
  { id: "market-analysis", name: "Market analysis" },
  { id: "private-team-updates", name: "Private team updates", isPaid: true },
  { id: "live-signals", name: "Live signals", isPaid: true, adminPosts: true },
  { id: "one-on-one-request", name: "One-on-one request", note: "Visible to all members" },
  {
    id: "full-trading-course",
    name: "Full trading course",
    isPaid: true,
    adminPosts: true,
    holdToView: true,
  },
];

export const DEFAULT_CHANNEL = CHANNELS[0];

export const findChannel = (id) => CHANNELS.find((channel) => channel.id === id);
