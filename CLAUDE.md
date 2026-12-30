# CR Matrix

A community chat app for learning forex and crypto. `frontend/` is React, Vite and Tailwind in plain JavaScript. `backend/` is Express, Mongoose and Socket.IO. Each deploys to Vercel as its own project.

## Commands

Run these in `frontend/` or `backend/`:

- `npm run dev`: web on port 5173, API on port 5000
- `npm test`
- `npm run lint` and `npm run build`: front end only

## Rules

- Merging to `main` deploys to production. Work on a branch and open a pull request. Only the owner merges.
- Never commit secrets or `.env` files. This repo is public.
- Ask before changing auth, the database or API contracts, or adding a major dependency.
- The API checks access. What the front end hides is only for display.
- Check everything a client sends with `backend/utils/validate.js`. See `docs/api-limits.md`.
- Colours, radii and motion are tokens. See `frontend/README.md`.
- Never claim that content protection is guaranteed. See `docs/content-protection.md`.

## Agent skills

### Issue tracker

GitHub Issues, through the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The default five labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single context: one `CONTEXT.md` and `docs/adr/` at the root, created when first needed. See `docs/agents/domain.md`.
