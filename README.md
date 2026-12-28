# Pure Clean – Backend Variant (Shared Data)

Same UI as the main branch, but requests are stored in **Vercel KV** so customers and
cleaners see the same data across devices/browsers.

## Setup (5 minutes)
1. Push/merge this branch, then in Vercel: **Project → Storage → Create Database → KV (Upstash)** → Connect to this project. Env vars `KV_REST_API_URL` + `KV_REST_API_TOKEN` are added automatically.
2. (Optional) Set `CLEANER_KEY` env var to change the cleaner accept password (default `clean2026`).
3. Deploy. The client `index.html` here auto-detects the API: it calls `/api/requests` and falls back to localStorage if the API errors.

## API
- `GET /api/requests?type=shoe|cabin|all` — list requests
- `POST /api/requests` — body `{type, pairs?, services?, date, notes}` → creates Pending request
- `PATCH /api/requests` — header `X-Cleaner-Key: <key>`, body `{id, action:"accept"}` → accepts

## Production notes
- Replace the shared `CLEANER_KEY` header with real auth (e.g. Vercel Auth / NextAuth) before launch.
