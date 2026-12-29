/** Number of messages the API returns per room. */
export const HISTORY_LIMIT = 50;

const EMPTY_ROOM = { messages: [], status: "loading" };

export const initialState = { rooms: {}, deletedIds: [] };

export const selectRoom = (state, room) => state.rooms[room] ?? EMPTY_ROOM;

const byTime = (a, b) => a.createdAt.localeCompare(b.createdAt);

/**
 * Merges fetched history into what is already on screen. History is the truth
 * for the period it covers, so messages missing from it were deleted. Keeps
 * older messages beyond the limit, and newer ones that arrived mid-request.
 */
export function mergeHistory(current, history) {
  const newest = history.at(-1)?.createdAt ?? "";
  const oldest = history.length >= HISTORY_LIMIT ? history[0].createdAt : "";
  const ids = new Set(history.map((message) => message.id));
  const kept = current.filter(
    ({ id, createdAt }) => !ids.has(id) && (createdAt > newest || createdAt < oldest)
  );
  return [...kept, ...history].sort(byTime);
}

function updateRoom(state, room, changes) {
  return {
    ...state,
    rooms: { ...state.rooms, [room]: { ...selectRoom(state, room), ...changes } },
  };
}

export function messageReducer(state, action) {
  const { room } = action;
  const { messages, status } = selectRoom(state, room);

  switch (action.type) {
    case "load":
      // Keep showing what we have while refreshing
      return updateRoom(state, room, { status: status === "ready" ? "ready" : "loading" });

    case "loaded": {
      const history = action.messages.filter(({ id }) => !state.deletedIds.includes(id));
      return updateRoom(state, room, {
        messages: mergeHistory(messages, history),
        status: "ready",
      });
    }

    case "failed":
      return updateRoom(state, room, { status: status === "ready" ? "ready" : "error" });

    case "received":
      if (messages.some(({ id }) => id === action.message.id)) return state;
      return updateRoom(state, room, { messages: [...messages, action.message] });

    case "deleted":
      return {
        ...updateRoom(state, room, { messages: messages.filter(({ id }) => id !== action.id) }),
        deletedIds: [...state.deletedIds, action.id],
      };

    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}
