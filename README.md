# Pure Clean – Shoe & Cabin Cleaning Service

Single-page cleaning service app: customers book shoe or cabin cleaning, cleaners log in to accept requests.

## Run locally
Open `index.html` directly in a browser, or:
```sh
npx serve .
```

## Deploy
Static site — works on Vercel, Netlify, GitHub Pages, or any static host. No build step.

## Features
- Shoe & cabin cleaning booking forms with validation (future dates, 1–50 pairs)
- Draft saving ("Save & Continue Later") via localStorage
- Cleaner dashboard: availability, notifications, accepted history
- Request tracking with status (Pending / Accepted)
- Customer reviews
- Contact modal + toast notifications
- XSS-safe rendering (all user input escaped with textContent/esc())

## Notes
- Data is stored per-browser in localStorage (no backend). For shared customer↔cleaner data, add a backend (e.g. Vercel KV / Supabase).
- Cleaner login is a demo gate (password `clean2026` in index.html) — replace with real auth before production.
