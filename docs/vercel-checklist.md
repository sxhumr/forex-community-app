# Vercel checklist

Two projects deploy from this repo. A merge to `main` redeploys both to production. The repo only holds `frontend/vercel.json`, which sends all paths to the app, so everything else lives in the dashboard.

## Web: `forex-community-web`

- Git: `sxhumr/forex-community-app`, production branch `main`
- Root directory: `frontend`, framework: Vite
- Domain: `cr-matrix.vercel.app`
- Production variables: `VITE_API_BASE_URL`, `VITE_SOCKET_URL`
- Leave `VITE_ENABLE_MOCKS` unset in production

## API: `forex-community-api`

- Git: `sxhumr/forex-community-app`, production branch `main`
- Root directory: `backend`, framework: Express
- Fluid compute: on
- Production variables: `MONGO_URI`, `JWT_SECRET`, `FRONTEND_URL`, `FOREX_API_KEY`
- Preview variables: the same names, using the separate `forex-chat-preview` database
- Needed later: `REDIS_URL`, and `OTP_ENABLED`, `OTP_EMAIL`, `OTP_EMAIL_PASS`

## Confirm yourself

- [ ] Prices are cached: request `/api/market/pair?symbol=EURUSD&range=1D` twice. The second response should have `x-vercel-cache: HIT`
- [ ] Atlas Network Access allows Vercel, whose IP addresses change
- [ ] The old Render service is off, or no longer deploys from `main`
- [ ] Web previews can't call the API: preview URLs aren't in `FRONTEND_URL`. Test locally, or add one when needed
