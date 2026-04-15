# Book Studio (frontend)

Next.js App Router UI for the **trail-task** book-generation API: list books, editor brief → outline (Gemini) → chapter gates → final review → compile (.txt / .docx).

## Prerequisites

1. **API** running from the repo root with `SUPABASE_*`, `GEMINI_API_KEY`, etc. (see root `.env.local`).
2. Default API URL: `http://localhost:3000`.

## Local development

From **`trail-task/frontend`**:

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

The dev server listens on **http://localhost:3001** so it does not clash with the Express API on port **3000**.

In another terminal, from the repo root:

```bash
npm run dev
```

Open **http://localhost:3001**.

## Environment

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Browser + default server fetch target (e.g. `http://localhost:3000`). |
| `API_BASE_URL` | Optional override for **server** components only (e.g. internal hostname in Docker). |

## Production build

```bash
npm run build
npm start
```

`npm start` defaults to port **3000**; set `PORT=3001` if the API shares the same host.

## Deployment notes

- **CORS**: the API uses `cors({ origin: true })`, so any deployed frontend origin is allowed as long as the browser can reach the API URL you set in `NEXT_PUBLIC_API_URL`.
- **HTTPS**: use `https://` in `NEXT_PUBLIC_API_URL` when the API is served over TLS.
- **Same-origin**: you can put Next behind the same host and reverse-proxy `/api` to Express, then set `NEXT_PUBLIC_API_URL` to that origin (empty path) and ensure paths stay `/api/...`.

## Stack

- Next.js 16 (App Router), React 19, Tailwind CSS 4, TypeScript.
- Fonts: Newsreader + Source Sans 3 (Google Fonts).
