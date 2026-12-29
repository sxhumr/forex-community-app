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

- `src/app`: routes, app shell, auth guard and theme
- `src/components/ui`: shared components
- `src/features`: `auth`, `chat`, `content` and `market`, each with its own UI and data code
- `src/services`: HTTP client, chat transport and config
- `src/mocks`: sample data for features the API doesn't have yet

Colours are design tokens in `src/index.css`. Tailwind's own palette is off, so components can only use tokens.

See `../docs` for realtime, content protection and Vercel notes.
