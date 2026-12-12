You are building "Missioni" — a playful, GTA-inspired web app where one partner assigns real-life "missions" (errands, dates, small tasks) to the other on a real map, with pink-heart rewards. UI language: Italian. Mobile-first, great on desktop.

Stack: Vite + React + TypeScript + Tailwind + lucide-react + react-router. Backend: Supabase (auth, Postgres, storage, realtime) via @supabase/supabase-js. Map: MapLibre GL + OpenFreeMap. Geocoding: Photon. No paid APIs, no map API keys. The frontend must build to static files (dist/) deployable on cPanel.

#####################################################################
0. HOW TO WORK — READ FIRST AND FOLLOW STRICTLY
#####################################################################
This spec is large. Do NOT build everything at once. Work in PHASES.

A) Before writing any code:
   1. Save this entire prompt verbatim as /docs/SPEC.md.
   2. Create /docs/PLAN.md with every phase below and every checklist item as "- [ ]", plus sections "Decisions" and "Extra requests".
   3. Create CLAUDE.md in the project root containing: "Always read /docs/PLAN.md and the relevant sections of /docs/SPEC.md before working. Work one phase at a time, stop at the end of each phase and wait for 'continua'. Never remove features from earlier phases." plus the stack and the commands (npm run dev, npm run build).
   These files are the single source of truth, so work survives /clear and new sessions.

B) Build ONLY the current phase. When it's done:
   1. Re-read the phase's sections in /docs/SPEC.md and /docs/PLAN.md.
   2. Run `npm run build` and fix all TypeScript/build errors.
   3. Check every checklist item; tick "- [x]" only if it really works. Fix gaps before stopping.
   4. Commit with message "Fase N: <title>".
   5. Reply in Italian: "✅ FASE N COMPLETATA", what you built, how I can test it (URL of the dev server, what to click), anything not done and why, and any action I must do manually (e.g. run a SQL file in Supabase).
   6. STOP and wait for "continua".

C) At the start of each phase re-read PLAN.md and SPEC.md. If a change touches earlier work, re-test it.

D) Secrets: Supabase URL and anon key go in .env.local as VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY. Add .env.local to .gitignore and create .env.example. Ask me for the values when you first need them. Never commit secrets, never use the service_role key in the frontend.

E) Database changes: write them as numbered SQL files in /supabase/migrations/ (001_init.sql, 002_...). After writing one, tell me to open Supabase → SQL Editor, paste the file and run it, and wait for my confirmation. Make migrations idempotent where possible (create ... if not exists, drop policy if exists).

F) Keep components small (one per file). Keep providers behind src/services/mapService.ts, geocodeService.ts, storageService.ts. Start the dev server with `npm run dev` when I need to test, and tell me the URL.

PHASES:
FASE 1 — Fondamenta: progetto Vite, Tailwind, design system, layout, top bar con tab, routing, componente MissionCard con dati finti (§1, §2, §5).
FASE 2 — Mappa reale: MapLibre + OpenFreeMap con stile GTA, pin custom, tap per mettere il pin, ricerca e reverse geocoding Photon (§3).
FASE 3 — Backend e login: migration SQL, RLS, RPC, storage, auth magic link, schermata nickname, profilo (§9, §10).
FASE 4 — Creazione missione: form completo, anteprima live, salvataggio, link condiviso, lista "Le mie missioni" (§4).
FASE 5 — Ricevere una missione: pagina /m/{slug}, accetta, compiuta/fallita, overlay MISSIONE COMPIUTA e WASTED, realtime (§6).
FASE 6 — Tab Globale (§7).
FASE 7 — Tab Fotocamera (§8).
FASE 8 — Deploy: GitHub + GitHub Actions verso cPanel via FTP, .htaccess per le route, configurazione Supabase per il dominio (§12).
FASE 9 — Rifinitura e controllo finale: tutta la §11, test a 375px e desktop, rilettura di SPEC.md voce per voce contro PLAN.md.

#####################################################################
1. LOOK & FEEL
#####################################################################
- Vibe: GTA VI mission HUD. Dark navy panels, hot pink accents, bold condensed uppercase headings. Inspired, not copied: no GTA logos, fonts or artwork.
- Colors (CSS variables): --navy-900 #141a30 (app bg), --navy-800 #1b2240 (panels), --navy-700 #232b4f (inputs/cards), --line #343b63, --pink #f46aa8 (primary), --pink-light #ff9bcc, --ink #f3f4fb, --muted #a4a9c8, --gold #ffd166 (Missione compiuta), --red #e5383b (Wasted).
- Fonts (Google Fonts): "Barlow Condensed" 700/800 for headings, tabs, buttons, labels (uppercase, slight letter-spacing); "Figtree" 400–600 for body.
- Square corners (2–4px). Pink 3px top border on mission cards. Thin 1px borders. Shadows only under floating cards.
- Field labels: small uppercase condensed, muted ("DOVE", "MISSIONE", "CATEGORIA").

#####################################################################
2. LAYOUT
#####################################################################
- Top bar (navy, full width): centered tabs "MISSIONI" | "🌐 GLOBALE (n)" | "📷 FOTOCAMERA"; active = pink text + pink underline. Right: user chip (pink square with initial + nickname + chevron → menu: Modifica nickname, Le mie ricompense, Esci).
- Desktop (≥900px): left panel 380–420px (navy-800) + map filling the rest.
- Mobile: map on top (~50vh), panel below scrollable, primary button sticky at the bottom. No horizontal scroll at 375px.

#####################################################################
3. MAP (real, free)
#####################################################################
- MapLibre GL JS + OpenFreeMap vector tiles (style https://tiles.openfreemap.org/styles/liberty). Keep attribution "OpenFreeMap © OpenStreetMap" visible.
- Restyle at runtime to a GTA look: bright blue water (~#29a3d0), light grey land (#e6e9ef), slightly darker buildings, green parks (#8fc98a), pale yellow/cream major roads, bold place labels with white halo, hide POI clutter.
- Default center: geolocation if allowed, else Rome (41.8986, 12.4768), zoom 13.
- While creating: big overlay hint top-center "TOCCA LA MAPPA PER METTERE IL PIN" (condensed white, dark outline).
- Tap/click drops or moves the draft pin and reverse-geocodes the place name.
- Custom HTML marker: navy teardrop, white border, category icon in pink, small pink heart badge top-right, rotating dashed white ring on the active pin (off with prefers-reduced-motion). Completed = grey pin, failed = red-tinted.
- Next to the active pin: the MissionCard popup (§5). Under the pin, distance from the user ("1,1 km") if geolocation is available.
- Search input "Cerca un luogo, un indirizzo o tocca la mappa": Photon API (https://photon.komoot.io/api/?q=...&lang=it&lat=..&lon=.. and /reverse). Debounce 300ms, bias to map center, dropdown with name + city; selecting flies the map there and places the pin. Errors → toast.

#####################################################################
4. MISSIONI TAB — create a mission
#####################################################################
- Header: "NUOVA MISSIONE ▾" + subtitle "Metti un pin e dai un nome alla missione". Right: toggle "🔒 PRIVATA" / "🌐 PUBBLICA" and a pencil icon (edit sender display name).
- Form card:
  • DOVE: search (§3).
  • MISSIONE: input, placeholder "es. Compra dei fiori, Prendi un caffè" (max 40) → big title on the card.
  • PER: short input, default "Lui".
  • CATEGORIA: 4×2 tiles icon + label: Commissioni ($), Fitness (dumbbell), Guida (car), Shopping (shirt), Cibo (utensils), Appuntamenti (heart), Regali (gift), Casa (home). Selected = solid pink, navy text.
  • RICOMPENSA: buttons ♥ / ♥♥ / ♥♥♥ (selected solid pink). On the right a dashed "+ NOTA" button revealing an optional "Dettagli" textarea (max 160).
- Live preview: while typing, the map card updates in real time with a pink "NUOVA MISSIONE" tag.
- Sticky button "CONDIVIDI MISSIONE" (share icon), disabled until pin + title exist. On click: save, create link {SITE_URL}/m/{slug} (8-char random slug), use Web Share API (title "Nuova missione per te", text "+♥♥♥ {nome} apprezzerà molto: {missione}", url) or copy the link with toast "Link copiato".
- "LE MIE MISSIONI" (via the "NUOVA MISSIONE ▾" dropdown or below the form): tabs Attive / Compiute / Fallite; row = category icon, title, place, hearts, status. Click → map flies to it and opens its card. Creator can edit or delete while status is open.

#####################################################################
5. MISSION CARD (core visual, one component, reused everywhere)
#####################################################################
Navy card, pink 3px top border, optional pink tag top-right ("NUOVA MISSIONE").
- Small pink uppercase line: mission name/category.
- Row: pink square with sender's initial (navy letter) + BIG uppercase condensed title.
- "+♥♥♥  {Mittente} apprezzerà molto" (1 = "apprezzerà", 2 = "apprezzerà molto", 3 = "apprezzerà tantissimo"), hearts pink.
- Details text if present.
- Divider, footer: map-pin icon + place name left, status ("Anteprima", "Accettata", "Compiuta"…) right.
Props: mission, variant ("map" | "large" | "camera").

#####################################################################
6. RECEIVING A MISSION — /m/{slug}
#####################################################################
- Viewable without login: full map on the pin, large card, distance, button "APRI IN MAPPE" (directions link to lat,lng for Google/Apple Maps).
- "ACCETTA MISSIONE" (login required → assignee = me, status accepted), then "MISSIONE COMPIUTA" and "HO FALLITO".
- MISSIONE COMPIUTA: optional proof photo (upload, or open Fotocamera with this mission preloaded), then full-screen overlay: gold condensed "MISSIONE COMPIUTA" with hard black shadow, subline "+♥♥♥ RISPETTO", scale-in, ~2.5s, sound toggle off by default.
- HO FALLITO: red "WASTED" overlay with briefly desaturated background.
- Creator sees status changes live (Supabase Realtime) with a toast.

#####################################################################
7. GLOBALE TAB
#####################################################################
- Map + list of PUBLIC missions from everyone; tab shows the count. Clustered pins, newest first, category filter chips, "Vicino a me" (5 km).
- Show nickname only, never emails. "Segnala" button on each public mission.
- Privacy: public missions show place name only and coordinates rounded to ~100 m.

#####################################################################
8. FOTOCAMERA TAB
#####################################################################
- Choose one of my missions or "Missione personalizzata" (editable text).
- Before access, a card: "LIVE CAMERA — Tocca Avvia fotocamera per consentire l'accesso, oppure usa la fotocamera del dispositivo." Buttons "AVVIA FOTOCAMERA" (getUserMedia, front/back) and "USA FOTOCAMERA DEL DISPOSITIVO" (<input type="file" accept="image/*" capture="environment">). Small text "Le foto restano sul tuo dispositivo · Privacy".
- Live video with the mission card overlaid top-left (draggable).
- Segmented mode switch: "◆ MISSIONE COMPIUTA" (gold), "◆ WASTED" (red, grey filter), "◆ MISSIONE PERSONALIZZATA" (pink card).
- Controls: "MODIFICA" (edit overlay text), big round white shutter, "GIRA" (flip).
- Shutter composites frame + overlay on a canvas → preview with "SALVA" (PNG download) and "CONDIVIDI" (Web Share with file). Nothing is uploaded unless attached as proof.
- Camera denied → toast "Accesso alla fotocamera negato, usa la fotocamera del dispositivo". Note: camera and geolocation need HTTPS (localhost is fine).

#####################################################################
9. AUTH & PROFILE
#####################################################################
- Supabase Auth: magic link email (Google login optional, add only if I ask). Viewing a shared mission needs no login; creating/accepting does. After login, return to the page the user came from (e.g. /m/{slug}).
- First login → mandatory nickname screen (max 20 chars). Never show raw ids like "user_e955d59…".
- Profile: hearts earned (sum of rewards of missions I completed as assignee), missions completed/failed, hearts given.

#####################################################################
10. DATA MODEL (Supabase + RLS)
#####################################################################
profiles: id uuid (= auth.users.id), nickname text, created_at
missions: id uuid pk, slug text unique, creator_id → profiles, assignee_id null → profiles, for_label text default 'Lui', title text, place_name text, lat double precision, lng double precision,
  category text check in ('commissioni','fitness','guida','shopping','cibo','appuntamenti','regali','casa'),
  reward int check 1..3, note text null, visibility text check in ('private','public') default 'private',
  status text check in ('open','accepted','completed','failed') default 'open',
  proof_photo_path text null, created_at, accepted_at, completed_at
reports: id, mission_id, reporter_id, reason, created_at
Storage bucket "proofs" (private; signed URLs for creator and assignee only).
RLS:
- SELECT: creator or assignee, or visibility = 'public'. Shared links use a security-definer RPC get_mission_by_slug(slug) returning only card fields (works for anon).
- INSERT: authenticated, creator_id = auth.uid().
- UPDATE: creator edits while status = 'open'; RPC accept_mission(slug) sets assignee if null; assignee sets completed/failed + proof.
- DELETE: creator only.
Trigger to create a profiles row on signup. Realtime enabled on missions.

#####################################################################
11. QUALITY BAR (checked in Fase 9, respected in every phase)
#####################################################################
- 375px wide: no horizontal scroll; panel and map stack. Inputs 16px on mobile (no iOS zoom).
- End-to-end: pin drop, search, live preview, share link, receiver page, accept → complete with overlay.
- Italian empty states (e.g. "Nessuna missione attiva — crea la prima: scegli un obiettivo, una ricompensa e un punto sulla mappa").
- Loading skeletons on map and lists; toasts for errors (geocoding down, camera denied, offline).
- prefers-reduced-motion respected. `npm run build` passes with no errors.

#####################################################################
12. DEPLOY (Fase 8)
#####################################################################
- Push to my GitHub repo (ask me for the URL; guide me through `git remote add` and first push).
- GitHub Actions workflow .github/workflows/deploy.yml: on push to main → npm ci → npm run build (with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from repo secrets) → upload dist/ to cPanel with SamKirkland/FTP-Deploy-Action (secrets FTP_SERVER, FTP_USERNAME, FTP_PASSWORD, target folder configurable, e.g. public_html/missioni/).
- public/.htaccess with SPA fallback so /m/{slug} and other routes serve index.html; respect a sub-folder base path if used (Vite `base`).
- Give me a step-by-step Italian checklist: which GitHub secrets to add and where, the FTP account to create in cPanel, enabling HTTPS, and in Supabase → Authentication → URL Configuration: Site URL and Redirect URLs for the production domain and http://localhost:5173.

Start now with step A, then FASE 1 only.
