# Pubblicazione su Cloudflare Pages

L'app è un sito statico (`dist/`). Cloudflare Pages la ricostruisce e la pubblica da solo a ogni push su `main` del repo GitHub. Gratis, con HTTPS automatico (serve per fotocamera e posizione sul telefono).

Nel repo c'è già tutto il necessario:
- `.nvmrc` → Node 22 per la build (Vite 8 richiede Node 20.19 o più recente).
- `public/_headers` → cache lunga per i file in `/assets/` e qualche intestazione di sicurezza (fotocamera e posizione consentite solo all'app).
- Nessun `404.html`: così Cloudflare Pages tratta l'app come single-page app e serve `index.html` per tutti i percorsi (`/m/abc123`, `/globale`, `/profilo`…). Non serve un file `_redirects`.

## 1. Crea il progetto su Cloudflare
1. Accedi a https://dash.cloudflare.com (l'account gratuito basta).
2. Menu a sinistra: **Workers & Pages** → **Create application**.
3. In fondo alla pagina scegli il link per **Pages** (*Get started* / *Continue to Pages*), poi **Import an existing Git repository**.
4. Scegli **GitHub**, autorizza Cloudflare e dai accesso al repo `spotti-fy/missionigta6`.
5. Seleziona il repo → **Begin setup**.

## 2. Impostazioni di build
| Campo | Valore |
|---|---|
| Project name | `missioni` (diventa `missioni.pages.dev`; se è già preso Cloudflare aggiunge un suffisso: segnati l'indirizzo vero) |
| Production branch | `main` |
| Framework preset | `React (Vite)` oppure `None` |
| Build command | `npm run build` |
| Build output directory | `dist` |

**Environment variables** (sezione in fondo, prima di salvare):
| Nome | Valore |
|---|---|
| `VITE_SUPABASE_URL` | lo stesso del tuo `.env.local` |
| `VITE_SUPABASE_ANON_KEY` | la chiave *publishable* del tuo `.env.local` (mai la `service_role`) |

Poi **Save and Deploy**. La prima build dura 1–2 minuti.

> Se dimentichi le variabili l'app si apre lo stesso, ma senza login né salvataggio (usa i dati finti). Aggiungile da **Settings → Variables and Secrets** e rilancia la build da **Deployments → … → Retry deployment**: le variabili `VITE_` vengono lette solo durante la build.

## 3. Supabase: indirizzi consentiti per il login
Supabase → il tuo progetto → **Authentication → URL Configuration**:
- **Site URL**: `https://missioni.pages.dev` (il tuo indirizzo vero)
- **Redirect URLs** (tienile tutte):
  - `https://missioni.pages.dev/**`
  - `http://localhost:5173/**`
  - facoltativo, per le anteprime dei branch: `https://*.missioni.pages.dev/**`

Senza questo passaggio il link nell'email riporterebbe a localhost.

## 4. Prova
- Apri `https://missioni.pages.dev`, accedi con il link o il codice via email.
- Crea una missione, copia il link `/m/…` e aprilo da un altro telefono: deve caricarsi direttamente (fallback SPA).
- Dal telefono prova Fotocamera e "Vicino a me" (ora c'è HTTPS).

## Dopo
- Ogni `git push` su `main` pubblica una nuova versione da solo.
- Dominio tuo (facoltativo): progetto Pages → **Custom domains** → *Set up a custom domain*. Poi aggiungi anche quel dominio in Supabase (Site URL e Redirect URLs).
- Piano gratuito: 500 build al mese, più che sufficienti.
