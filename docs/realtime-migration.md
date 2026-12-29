# Realtime on Vercel

Socket.IO runs on Vercel Functions over WebSocket. Source: [Vercel's WebSocket docs](https://vercel.com/docs/functions/websockets), checked 29 December 2026.

## What Vercel requires

- **WebSocket only.** The client must set `transports: ["websocket"]`. Long-polling doesn't work.
- **Fluid compute.** It is on for `forex-community-api`.
- **Export the server, don't listen.** The entry file must `export default server`. In our tests:
  - `listen()` alone: HTTP worked, WebSocket upgrades returned a 500.
  - `listen()` plus an export: every request hung.
  - Export alone: HTTP and WebSocket both worked.
- **Connections end** when the function reaches its maximum duration. The project's default is 300 seconds.
- **Each connection stays on one function instance.** Users in the same room can be on different instances.

## What the client already does

- `frontend/src/services/chatTransport.js` is the only file that uses Socket.IO.
- It reconnects automatically and reports its status to the UI.
- `useChat` fetches the open room again after every connection. `messageStore.js` merges the result without duplicates and drops messages deleted in the meantime.

## Back-end steps

1. **Merge the server export fix** (pull request #1).
2. **Add the Redis adapter.** Until then, live messages only reach users on the sender's instance. Others see them after a refetch.
   - Create a Redis database that supports TCP connections, and add `REDIS_URL` to the API project.
   - Install `@socket.io/redis-streams-adapter` or `@socket.io/redis-adapter`, and pass it to `new Server(server, { adapter })`.
   - Test with clients held on two different instances. One browser with two tabs proves nothing.
3. **Fetch only what was missed.** Add `GET /api/messages?room=…&after=<message id>`. The API returns the newest 50, so a longer gap loses messages today.
4. **Acknowledge sends.** Have `sendMessage` call back with the saved message or an error. Failures are silent now. Include a client-generated ID so a retry can't post twice.
5. **Check payloads.** `sendMessage` and `deleteMessage` destructure their argument outside `try`, so an empty payload causes an unhandled rejection.
6. **Lower `maxPoolSize`.** Every instance opens its own pool of up to 50 MongoDB connections, and Atlas tiers cap the total.
7. **Watch cost.** Open sockets keep a function instance running.

## If you change transport later

Return the same `ChatTransport` shape from `chatTransport.js`. No UI file needs to change.
