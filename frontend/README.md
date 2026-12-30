# CR Matrix front end

React, Vite and Tailwind.

```
npm install
npm run dev      # http://localhost:5173, expects the API on port 5000
npm run lint
npm test
npm run build
```

## Environment

Set these in `.env.local` (git-ignored) or in Vercel:

- `VITE_API_BASE_URL`: API address
- `VITE_SOCKET_URL`: socket address, defaults to the API address
- `VITE_ENABLE_MOCKS`: `true` shows sample files and attachments in a production build. Always on in development

## Structure

- `src/app`: routes, app shell, page transitions, auth guard and theme
- `src/components/ui`: shared components
- `src/hooks`: shared hooks. `useLoad` handles loading, errors and retries
- `src/features`: `access`, `account`, `auth`, `chat`, `content`, `market`, `members` and `settings`, each with its own UI and data code
- `src/services`: HTTP client, stored login, chat transport and config
- `src/mocks`: sample data for features the API doesn't have yet

Colours are design tokens in `src/index.css`. Tailwind's own palette is off, so components can only use tokens. Corners are `rounded-card`, `rounded-control` or `rounded-inner`, and `rounded-full` for circles.

## Motion and loading

- Durations and easings are tokens in `src/index.css`. `src/app/motion.js` has the ones JavaScript needs. Reduced motion turns them off.
- `GlideHighlight` marks the active item in a list or group of tabs.
- `Handoff` shows a skeleton while content loads, then fades to it. `Spinner` and `Button isBusy` cover actions. All wait 150 ms, so fast loads don't flash.
- The page animation runs when the path changes, not the query string. Keep it that way, or switching channels will drop the chat connection.

## Settings without a back end

`src/features/settings/settingsMock.js` holds the notification and chat preferences. They are marked "Coming soon", nothing reads them and they reset on refresh. Display name, password and active sessions also need API support.

The API doesn't return the email address, so the app remembers the one typed at login until sign out.

See `../docs` for realtime, content protection and Vercel notes.
