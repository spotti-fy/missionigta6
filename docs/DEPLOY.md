# Pubblicazione su Cloudflare (Workers, file statici)

L'app è un sito statico (`dist/`). Cloudflare la ricostruisce e la pubblica da sola a ogni push su `main` del repo GitHub. Gratis, con HTTPS automatico (serve per fotocamera e posizione sul telefono).

Cloudflare oggi crea i nuovi progetti collegati a Git come **Worker** (Workers Builds) invece che come progetto Pages: il risultato è lo stesso. Nel repo c'è già tutto il necessario:
- `wrangler.jsonc` → Worker `missionigta6` che serve solo i file di `dist/`; con `not_found_handling: single-page-application` i percorsi come `/m/abc123`, `/globale`, `/profilo` aprono l'app.
- `public/_headers` → cache lunga per i file in `/assets/` e qualche intestazione di sicurezza.
- `.nvmrc` → Node 22 per la build (Vite 8 richiede Node 20.19 o più recente).

## 1. Il Worker (già creato: `missionigta6`)
Se dovessi ricrearlo: dash.cloudflare.com → **Workers & Pages** → **Create application** → **Import a repository** → GitHub → `spotti-fy/missionigta6`. Il nome del Worker deve restare `missionigta6` (uguale a `name` in `wrangler.jsonc`).

## 2. Impostazioni di build
Worker `missionigta6` → **Settings** → sezione **Build**:
| Campo | Valore |
|---|---|
| Branch | `main` |
| Build command | `npm run build` |
| Deploy command | `npx wrangler deploy` |
| Root directory | vuoto (`/`) |
| API token | se compare *Configured API token unavailable*: clicca **Create new token** (o scegli dal menu un token tuo) e salva |

**Variables and secrets** (della build, nella stessa pagina) → **Add**:
| Nome | Valore |
|---|---|
| `VITE_SUPABASE_URL` | lo stesso del tuo `.env.local` |
| `VITE_SUPABASE_ANON_KEY` | la chiave *publishable* del tuo `.env.local` (mai la `service_role`) |

Le variabili `VITE_` vengono lette solo durante la build: dopo averle aggiunte rilancia il deploy (**Deployments** → ultima build → **Retry build**, oppure fai un nuovo push). Se mancano, l'app si apre lo stesso ma senza login né salvataggio (usa i dati finti).

## 3. L'indirizzo dell'app
**Settings → Domains & Routes** (o tab **Domains**): l'indirizzo `https://missionigta6.<tuo-sottodominio>.workers.dev` deve essere attivo. Copialo: serve al punto 4.

## 4. Supabase: indirizzi consentiti per il login
Supabase → il tuo progetto → **Authentication → URL Configuration**:
- **Site URL**: `https://missionigta6.<tuo-sottodominio>.workers.dev`
- **Redirect URLs** (tienile tutte):
  - `https://missionigta6.<tuo-sottodominio>.workers.dev/**`
  - `http://localhost:5173/**`

Senza questo passaggio il link nell'email riporterebbe a localhost.

## 5. Prova
- Apri l'indirizzo workers.dev e accedi con il link o il codice via email.
- Crea una missione, copia il link `/m/…` e aprilo da un altro telefono: deve caricarsi direttamente.
- Dal telefono prova Fotocamera e "Vicino a me" (ora c'è HTTPS).

## Dopo
- Ogni `git push` su `main` pubblica una nuova versione da sola.
- Dominio tuo (facoltativo): Worker → **Domains** → *Add custom domain*. Poi aggiungi anche quel dominio in Supabase (Site URL e Redirect URLs).
