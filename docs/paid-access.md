# Paid access

Private team updates, Live signals and Full trading course are for paid members. Only admins can post in the last two. The API enforces this, and the front end only decides what to show.

- **Rules:** `ROOMS` in `backend/utils/rooms.js`. `CHANNELS` in `frontend/src/features/chat/channels.js` must match it.
- **Paid members** have a `paidUntil` date in the future. Empty or past means free. **Admins** (`role: "admin"`) always have access.
- Access is read from the database, not the login token, because tokens last 7 days.
- Open connections are rechecked every 5 minutes, so live messages can continue for up to 5 minutes after access ends.
- The app asks for access again when the end date passes, when someone returns to the tab, and when the API refuses a request. If access has ended, it locks paid channels and clears their messages.

## API

- `GET /api/auth/me`: the current user's access
- `GET /api/admin/members?search=`: the first 50 matches (admins only)
- `PATCH /api/admin/members/:id` with `{ "months": 1, "paidUntil": null }`: adds 1, 3 or 12 months, and 0 removes access (admins only). `paidUntil` is the end date the admin saw. If it has changed, the API saves nothing and returns 409 with the current member, so a retry can't add months twice

`GET /api/messages` returns 403 for a paid room without access.

## Before the first deployment

Every existing account is free until someone changes it, and nobody can open the Members page until there is an admin. In the live database, set one, using the real username:

```js
db.users.updateOne({ username: "USERNAME" }, { $set: { role: "admin" } })
```

This is safe to run before deploying. After that, use the Members page to add paid members.
