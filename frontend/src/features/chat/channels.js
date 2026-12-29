/**
 * Channel ids must match VALID_ROOMS in the API. `isProtected` channels show
 * their messages inside ProtectedContent.
 */
export const CHANNELS = [
  { id: "general-chat", name: "General chat" },
  { id: "market-analysis", name: "Market analysis" },
  { id: "private-team-updates", name: "Private team updates", isProtected: true },
  { id: "live-signals", name: "Live signals", isProtected: true },
  { id: "one-on-one-request", name: "One-on-one request" },
  { id: "full-trading-course", name: "Full trading course", isProtected: true },
];

export const DEFAULT_CHANNEL = CHANNELS[0];

export const findChannel = (id) => CHANNELS.find((channel) => channel.id === id);
