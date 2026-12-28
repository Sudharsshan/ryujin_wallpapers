# Ryujin Wallpapers

A high-resolution RPG and anime wallpaper gallery powered by Sanity CMS, built with React, Vite, TypeScript, Tailwind CSS, and Vercel Serverless Functions.

**Live:** https://ryujinwallpapers.vercel.app

## Features

- **Curated Game Catalog** — Browse wallpapers across Wuthering Waves, Genshin Impact, Honkai: Star Rail, Zenless Zone Zero, Honkai Impact 3rd, Arknights: Endfield, and crossover artwork.
- **Discovery & Filtering** — Search in real time and filter by game, category, character, dominant color, resolution, tags, and featured status, with local sorting and a browser-persisted favorites vault (`localStorage`).
- **Adaptive Theming** — Neutral charcoal dark mode that automatically extracts a subtle accent color from the active home page wallpaper palette, plus a soft low-opacity baby-pink light mode.
- **Bandwidth-Safe Previews** — Grid cards load compressed `640px` thumbnails (`?w=640&q=75&auto=format`) and the modal lightbox/backdrop load `1280px` previews (`?w=1280&q=80&auto=format`), while the resolution badge displays each wallpaper's true original dimensions from asset metadata.
- **Protected Full-Resolution Downloads** — Full-resolution files are served exclusively through a server-side proxy (`GET /api/download?id=<id>`) so raw CDN asset URLs are never exposed to the client.
- **Daily Rate Limiting** — Enforces 15 downloads per IP per UTC day using Upstash Redis REST (with SHA-256 hashed IP keys) and an automatic in-memory fallback for local development.
- **Shareable Deep Links** — Copyable links (`?id=<wallpaperId>`) open straight to the selected wallpaper preview.
- **Web Analytics** — Integrated with Vercel Web Analytics (`@vercel/analytics/react`).

## Tech Stack

- **Frontend:** React 19, Vite 6, TypeScript, Tailwind CSS v4, Motion, Lucide Icons
- **Backend / Serverless:** Express (local dev runtime) & Vercel Serverless Functions (`/api/*`)
- **Content Source:** Sanity CMS (`apicdn.sanity.io` queried server-side via GROQ)
- **Rate Limiting:** Upstash Redis REST API (optional; falls back to in-memory `Map` locally)
- **Analytics:** Vercel Web Analytics (`@vercel/analytics/react`)

## Project Structure

```text
├── api/
│   ├── download.ts            # Rate-limited full-resolution download proxy
│   ├── health.ts              # Health check endpoint
│   └── sanity/
│       └── wallpapers.ts      # Compressed wallpaper feed proxy (GROQ)
├── src/
│   ├── pages/                 # LandingPage, WallpapersPage, SettingsPage
│   ├── widgets/               # App bar, ImagePopUp, ThemeContext, GameSelector, controls
│   ├── models/                # Wallpaper types, game/category definitions, tile layout
│   ├── misllaneous/           # Sanity API client, download helper, spotlight, URL utils
│   ├── App.tsx                # Root router, deep-link handling, background & modals
│   ├── index.css              # Tailwind v4 styles & dynamic accent CSS variables
│   └── main.tsx               # App entry point + Vercel <Analytics />
├── server.ts                  # Local Express server mounting Vite & /api/* handlers
├── vercel.json                # Vercel Vite build & SPA rewrite config
└── .env.example               # Environment variable template
```

## API Endpoints

| Endpoint | Method | Description |
| --- | --- | --- |
| `/api/health` | `GET`, `HEAD` | Returns `{ "status": "ok" }`. |
| `/api/sanity/wallpapers` | `GET`, `HEAD` | Fetches published wallpapers from Sanity and returns only compressed `thumbnailUrl` (`640px`), `previewUrl` (`1280px`), `metadata` (`dimensions`, `palette`, `lqip`), and document fields. Raw full-resolution asset URLs are omitted. |
| `/api/download?id=<documentId>` | `GET` | Validates the document ID, looks up the original image server-side, enforces the 15/day UTC IP limit, and streams the full-resolution image with `Content-Disposition: attachment` and `Cache-Control: private, max-age=3600`. Returns `429` JSON when the limit is reached. |

> **Future storage note:** `api/download.ts` includes a marked drop-in point to swap the Sanity byte-stream fetch for a short-lived presigned Cloudflare R2 redirect once full-resolution assets are migrated.

## Environment Variables

Configure these server-side only (never prefix with `VITE_`). See `.env.example` for the template.

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `SANITY_PROJECT_ID` | No | `qpxp9bet` | Sanity project ID queried server-side. |
| `SANITY_DATASET` | No | `production` | Sanity dataset name. |
| `SANITY_API_VERSION` | No | `2023-08-01` | Sanity GROQ API version (`YYYY-MM-DD`). |
| `UPSTASH_REDIS_REST_URL` | Recommended on Vercel | — | Upstash Redis REST endpoint for persistent daily download rate limiting across serverless instances. |
| `UPSTASH_REDIS_REST_TOKEN` | Recommended on Vercel | — | Upstash Redis REST bearer token paired with `UPSTASH_REDIS_REST_URL`. |

When the Upstash variables are unset, `/api/download` falls back to an in-memory `Map` (suitable for local development only).

## Local Development

```bash
# Install dependencies
npm install

# Create local environment file (optional)
cp .env.example .env

# Start Express + Vite dev server on http://localhost:3000
npm run dev
```

### Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Runs `server.ts` with `tsx`, serving Vite middleware and all `/api/*` endpoints on port `3000`. |
| `npm run lint` | Runs TypeScript type checking (`tsc --noEmit`). |
| `npm run build` | Builds the Vite frontend into `dist/` and bundles `server.ts` into `dist/server.cjs`. |
| `npm start` | Runs the bundled production Express server (`node dist/server.cjs`). |
| `npm run clean` | Removes build output (`dist/` and `server.cjs`). |

## Deployment (Vercel)

1. Import the repository into Vercel. `vercel.json` automatically configures:
   - **Build command:** `vite build` (keeps server bundles out of static assets)
   - **Output directory:** `dist`
   - **Rewrites:** Routes all non-`/api/*` paths to `/index.html` while keeping `/api/*.ts` as serverless functions.
2. Add `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (plus `SANITY_PROJECT_ID` / `SANITY_DATASET` if overriding defaults) in **Vercel Project Settings → Environment Variables**.
3. Ensure your deployment origin is allowed in Sanity if needed, and deploy.
