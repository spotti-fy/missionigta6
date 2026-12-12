# Missioni

Always read /docs/PLAN.md and the relevant sections of /docs/SPEC.md before working. Work one phase at a time, stop at the end of each phase and wait for 'continua'. Never remove features from earlier phases.

## Stack
- Vite + React + TypeScript + Tailwind (v4, @tailwindcss/vite) + lucide-react + react-router
- Backend: Supabase (auth, Postgres, storage, realtime) via @supabase/supabase-js
- Map: MapLibre GL + OpenFreeMap; geocoding: Photon. No paid APIs, no map API keys.
- Builds to static files in dist/ (deployed on Cloudflare as a static-assets Worker via Workers Builds, wrangler.jsonc, see docs/DEPLOY.md; the spec still says cPanel, the user changed it).
- UI language: Italian. Mobile-first.

## Commands
- `npm install` — install dependencies
- `npm run dev` — dev server on http://localhost:5173
- `npm run build` — type-check + production build to dist/

## Rules
- Secrets only in .env.local (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY); never commit them; never use service_role in the frontend.
- DB changes as numbered, idempotent SQL in /supabase/migrations/; the user runs them in Supabase SQL Editor.
- One component per file. Providers behind src/services/mapService.ts, geocodeService.ts, storageService.ts.
- End each phase: re-read SPEC/PLAN, `npm run build`, tick PLAN items that really work, commit "Fase N: <title>", reply in Italian with "✅ FASE N COMPLETATA".
