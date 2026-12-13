# PLAN — Missioni

Fonte di verità insieme a /docs/SPEC.md. Spuntare "- [x]" solo ciò che funziona davvero.

## Step A — Documenti
- [x] /docs/SPEC.md salvato verbatim
- [x] /docs/PLAN.md con fasi, checklist, Decisions, Extra requests
- [x] CLAUDE.md nella root (regole, stack, comandi)

## FASE 1 — Fondamenta (§1, §2, §5)
- [x] Progetto Vite + React + TypeScript
- [x] Tailwind configurato con i colori del design system
- [x] lucide-react e react-router installati
- [x] Variabili CSS: --navy-900, --navy-800, --navy-700, --line, --pink, --pink-light, --ink, --muted, --gold, --red
- [x] Font Google: Barlow Condensed 700/800 (titoli, tab, bottoni, label uppercase con letter-spacing), Figtree 400–600 (testo)
- [x] Angoli squadrati 2–4px, bordi 1px, ombre solo sotto card flottanti
- [x] Label campi: piccole, uppercase, condensed, muted
- [x] Top bar navy full width con tab centrate MISSIONI | 🌐 GLOBALE (n) | 📷 FOTOCAMERA; attiva = testo rosa + sottolineatura rosa
- [x] User chip a destra (quadrato rosa con iniziale + nickname + chevron) con menu: Modifica nickname, Le mie ricompense, Esci
- [x] Routing: / (Missioni), /globale, /fotocamera, /m/:slug, 404
- [x] Layout desktop ≥900px: pannello sinistro 380–420px (navy-800) + area mappa a riempire
- [x] Layout mobile: mappa sopra (~50vh), pannello sotto scrollabile, bottone primario sticky in basso
- [x] Nessuno scroll orizzontale a 375px; input 16px su mobile
- [x] Componente MissionCard (props mission, variant "map" | "large" | "camera"): bordo superiore rosa 3px, tag rosa opzionale, riga piccola rosa, quadrato rosa con iniziale + titolo grande, "+♥… {Mittente} apprezzerà / molto / tantissimo", dettagli, divider, footer luogo + stato
- [x] Dati finti per MissionCard e placeholder mappa
- [x] prefers-reduced-motion rispettato
- [x] npm run build senza errori
- [x] Commit "Fase 1: Fondamenta"

## FASE 2 — Mappa reale (§3)
- [x] MapLibre GL + OpenFreeMap (style liberty), attribution "OpenFreeMap © OpenStreetMap" visibile
- [x] Restyle GTA a runtime: acqua #29a3d0, terra #e6e9ef, edifici più scuri, parchi #8fc98a, strade principali crema, label con alone bianco, POI nascosti
- [x] Centro: geolocalizzazione o Sesto San Giovanni (45.5336, 9.2342), zoom 13 — vedi Extra requests
- [x] Overlay "TOCCA LA MAPPA PER METTERE IL PIN"
- [x] Tap/click mette o sposta il pin + reverse geocoding
- [x] Marker HTML custom: goccia navy, bordo bianco, icona categoria rosa, badge cuore, anello tratteggiato rotante (off con reduced-motion); compiuta grigio, fallita rosso
- [x] MissionCard popup accanto al pin attivo; distanza sotto il pin ("1,1 km")
- [x] Ricerca Photon con debounce 300ms, bias sul centro mappa, dropdown nome + città, flyTo + pin; errori → toast
- [x] Provider dietro src/services/mapService.ts e geocodeService.ts
- [x] Skeleton di caricamento mappa

## FASE 3 — Backend e login (§9, §10)
- [x] .env.local (VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY) in .gitignore + .env.example
- [x] supabase/migrations/001_init.sql idempotente: profiles, missions, reports, check, trigger profilo su signup
- [x] RLS SELECT/INSERT/UPDATE/DELETE come da §10
- [x] RPC get_mission_by_slug (security definer, anon) e accept_mission
- [x] Bucket storage "proofs" privato + policy (creator e assignee)
- [x] Realtime abilitato su missions
- [x] Auth magic link + ritorno alla pagina di provenienza
- [x] Schermata nickname obbligatoria al primo login (max 20)
- [x] Mai mostrare id grezzi
- [x] Profilo: cuori guadagnati, missioni compiute/fallite, cuori dati
- [x] src/services/storageService.ts

## FASE 4 — Creazione missione (§4)
- [x] Header "NUOVA MISSIONE ▾" + sottotitolo; toggle PRIVATA/PUBBLICA; matita per nome mittente
- [x] Campo DOVE (ricerca)
- [x] MISSIONE (max 40), PER (default "Lui")
- [x] CATEGORIA 4×2 con icone; selezionata rosa pieno
- [x] RICOMPENSA ♥/♥♥/♥♥♥ + "+ NOTA" → textarea Dettagli (max 160)
- [x] Anteprima live sulla mappa con tag "NUOVA MISSIONE"
- [x] "CONDIVIDI MISSIONE" sticky, disabilitato senza pin + titolo; salva, slug 8 caratteri, Web Share o copia + toast "Link copiato"
- [x] "LE MIE MISSIONI": tab Attive/Compiute/Fallite, righe, click → flyTo + card; modifica/elimina se open
- [x] Empty state italiano

## FASE 5 — Ricevere una missione (§6)
- [x] /m/{slug} visibile senza login: mappa sul pin, card large, distanza, "APRI IN MAPPE"
- [x] "ACCETTA MISSIONE" (login richiesto) → accepted
- [x] "MISSIONE COMPIUTA" con foto prova opzionale (upload o Fotocamera precaricata)
- [x] Overlay MISSIONE COMPIUTA oro, ombra nera netta, "+♥♥♥ RISPETTO", scale-in ~2.5s, suono off di default
- [x] "HO FALLITO" → overlay WASTED rosso con sfondo desaturato
- [x] Realtime: il creatore vede i cambi stato con toast
- [x] (extra) Lista "Missioni per me": missioni assegnate al mio account dal campo PER

## FASE 6 — Tab Globale (§7)
- [x] Mappa + lista missioni pubbliche, conteggio nella tab
- [x] Pin clusterizzati, più recenti prima, chip filtro categoria, "Vicino a me" (5 km)
- [x] Solo nickname, mai email; bottone "Segnala"
- [x] Coordinate arrotondate ~100 m, solo nome luogo

## FASE 7 — Tab Fotocamera (§8)
- [x] Scelta missione o "Missione personalizzata"
- [x] Card LIVE CAMERA con AVVIA FOTOCAMERA / USA FOTOCAMERA DEL DISPOSITIVO + nota privacy
- [x] Video live con card trascinabile in alto a sinistra
- [x] Switch modalità: MISSIONE COMPIUTA / WASTED / MISSIONE PERSONALIZZATA
- [x] MODIFICA, scatto, GIRA
- [x] Composizione su canvas → anteprima SALVA (PNG) / CONDIVIDI (Web Share file)
- [x] Fotocamera negata → toast
- [x] Extra: "USA COME PROVA" (sono il destinatario e la missione è accettata) → pagina missione con la conferma già pronta con lo scatto

## FASE 8 — Deploy (§12) → Cloudflare (Worker con file statici, cambio richiesto il 2026-12-12)
- [x] Repo già su GitHub (spotti-fy/missionigta6), push su main a ogni fase
- [x] Pubblicazione automatica: Workers Builds collegato al repo (build a ogni push su main, `npm run build` + `npx wrangler deploy`) al posto di GitHub Actions + FTP
- [x] wrangler.jsonc (assets ./dist, not_found_handling single-page-application) + public/_headers + .nvmrc (Node 22), base path "/"
- [x] Checklist italiana in docs/DEPLOY.md: impostazioni build del Worker, token API, variabili VITE_, Supabase URL Configuration
- [ ] Verifica dal vivo sull'indirizzo workers.dev (la fa l'utente: Cloudflare e Supabase non sono raggiungibili dall'ambiente cloud)

## FASE 9 — Rifinitura e controllo finale (§11)
- [x] 375px senza scroll orizzontale, input 16px (controllo automatico su tutte le pagine, con e senza login)
- [x] End-to-end: pin, ricerca, anteprima, link, ricevente, accetta → compiuta con overlay (Playwright con servizi simulati; dal vivo verificato dall'utente dopo il deploy)
- [x] Empty state italiani
- [x] Skeleton e toast (geocoding giù, fotocamera negata, offline)
- [x] prefers-reduced-motion
- [x] npm run build pulito
- [x] Rilettura SPEC.md voce per voce contro PLAN.md

## Decisions
- Tailwind v4 via @tailwindcss/vite; i colori sono definiti come CSS variables e mappati in `@theme`.
- Nessun repository GitHub ancora: il codice è versionato con git in locale e una copia dei sorgenti è in /mnt/project-files/missioni/ (cartella condivisa del progetto). Il push avverrà in Fase 8 (o prima se l'utente aggiunge il repo).
- In Fase 1 l'utente nel chip è finto ("Sammy"); il conteggio GLOBALE è finto (0) finché non c'è il backend.
- Tab e toggle usano icone lucide (Globe, Camera, Lock) al posto delle emoji 🌐 📷 🔒, per resa uniforme su tutti i dispositivi (come negli screenshot di riferimento).
- Breakpoint desktop `desk:` = 900px (Tailwind). Mobile: tutta la pagina scorre (mappa 50vh + pannello), bottone primario sticky.
- La riga piccola rosa della MissionCard mostra la categoria (il modello dati non ha un "nome missione" separato dal titolo).
- Stato 'open' mostrato come "In attesa"; "Anteprima" per la missione non ancora salvata (prop preview).
- In Fase 1 l'area mappa è un placeholder stilizzato (griglia + pin finto + MissionCard) che verrà sostituito da MapLibre in Fase 2.

- Fase 2: MapLibre v6 richiede il worker separato: `maplibre-gl-worker.mjs` viene importato con `?url` e passato a `setWorkerUrl` (mapService). In Fase 8 il .htaccess deve servire `.mjs` come JavaScript (`AddType text/javascript .mjs`).
- Fase 2: il CSS di MapLibre imposta `position: relative` su `.maplibregl-map`, quindi il contenitore della mappa usa uno stile inline `position:absolute; inset:0`.
- Fase 2: tiles OpenFreeMap e Photon non sono raggiungibili dall'ambiente di sviluppo cloud; la mappa, il restyle, i pin, la ricerca e il reverse geocoding sono stati verificati in Playwright con risposte simulate. Da verificare dal vivo sul computer dell'utente.
- Fase 2: i marker sono componenti React montati con createPortal dentro l'elemento HTML del marker MapLibre (MapMarker). Il pin attivo mostra la MissionCard accanto; su schermi stretti la mappa si sposta per tenerla visibile.
- Fase 2: le missioni finte sono mostrate come pin sulla mappa (Missioni e Globale); cliccando un pin o una riga si apre la card.

- Fase 3: aggiunta colonna `missions.sender_name` (nome mittente modificabile con la matita, §4); se vuota si usa il nickname del creatore.
- Fase 3: accettazione e completamento passano da RPC security definer (`accept_mission`, `finish_mission`) invece di una policy UPDATE per l'assegnatario, così l'assegnatario non può modificare altri campi. Il creatore non può accettare la propria missione.
- Fase 3: `get_my_stats()` calcola cuori guadagnati / compiute / fallite / cuori dati. Profili leggibili da tutti (solo nickname). Foto prova in `proofs/{mission_id}/...`.
- Fase 3: magic link con flowType "implicit" (funziona anche aprendo l'email su un altro dispositivo); il redirect torna alla pagina di provenienza (`/accedi?next=`). Serve in Supabase → Authentication → URL Configuration: Redirect URL `http://localhost:5173/**`.
- Fase 3: migration verificata su un Postgres 16 locale con stub di auth/storage (eseguita due volte, scenari RLS/RPC ok). Login testato in Playwright con Supabase simulato: *.supabase.co non è raggiungibile dall'ambiente cloud.
- Fase 4: la bozza del form è salvata in localStorage, così sopravvive al login con magic link (anche se il link apre una nuova scheda). Se non sei loggato, CONDIVIDI porta al login.
- Fase 4: il nome mittente (matita) è salvato nel browser e scritto in `missions.sender_name`; vuoto = nickname.
- Fase 4: "LE MIE MISSIONI" sta sotto il form ed è raggiungibile anche dal menu "NUOVA MISSIONE ▾". Attive = open + accepted. Eliminazione con conferma inline (niente dialog del browser).
- Fase 4: /m/{slug} carica già la missione reale via RPC get_mission_by_slug (sola lettura); accetta/compiuta arrivano in Fase 5. Il tab Globale usa ancora dati finti fino alla Fase 6.
- Fase 4: testato in Playwright con Supabase simulato (crea → link copiato, modifica, elimina, tab, 375px).
- Fix login (dopo Fase 4): gli errori del link magico (scaduto/già usato) ora appaiono come toast; aggiunto accesso alternativo con codice numerico dell'email (`verifyOtp`), che richiede `{{ .Token }}` nei template email di Supabase.
- Fix nickname: i progetti Supabase recenti non danno più in automatico i permessi sulle nuove tabelle ad anon/authenticated → "permission denied for table profiles". Aggiunta migration `002_grants.sql` con GRANT espliciti (riprodotto e verificato su Postgres locale). Gli errori di salvataggio nickname ora mostrano il messaggio di Supabase.
- Fix ricerca: il Photon pubblico rifiuta `lang=it` (accetta solo default/en/de/fr, risponde 400) → usiamo `lang=default`, cioè i nomi locali (italiano in Italia). Vale per ricerca e reverse.
- Ricerca più precisa: Photon con bias forte sulla zona inquadrata (zoom=12, location_bias_scale=0.1, 8 risultati). In più, voce "Cerca indirizzo preciso" (o Invio) che interroga Nominatim/OSM con civici, limitato all'Italia e preferendo ~25 km attorno alla mappa. Nominatim solo su richiesta esplicita (la sua policy vieta l'autocompletamento), max 1 richiesta/s.
- Civici: in Italia molti numeri civici non sono su OpenStreetMap (quindi né Photon né Nominatim li trovano) e non esiste un geocoder gratuito senza chiave con copertura migliore. Se il civico non c'è, la ricerca propone "Via X 150 · civico non mappato": pin sulla via con il civico scritto nel nome; un tocco sulla mappa entro ~800 m sposta il pin mantenendo l'indirizzo scritto.
- Fase 5: "HO FALLITO" chiede conferma (irreversibile). La foto prova si carica prima di chiudere la missione (le policy storage richiedono status accepted). Il pulsante Fotocamera nella conferma apre /fotocamera?missione={slug}: il precaricamento della missione lo completa la Fase 7.
- Fase 5: overlay montati fuori da #root (portal) così il filtro grigio di WASTED non li tocca; suono sintetizzato con Web Audio, spento di default (toggle "Suono" nella pagina missione, salvato nel browser).
- Fase 5: realtime su tre canali: creatore (creator_id=eq.me, toast + ricarica Le mie missioni), destinatario (assignee_id=eq.me, nuove missioni per me) e pagina missione (id=eq.<id>). "APRI IN MAPPE" usa Apple Mappe su iPhone/iPad, Google Maps altrove, con link all'altra.
- Fase 5: testato in Playwright con Supabase simulato (anonimo → accedi per accettare; accetta → compiuta con foto → overlay; accetta → fallita → WASTED). Realtime non verificabile dall'ambiente cloud.
- Fase 6: migration `004_public_missions.sql`: la policy SELECT non include più le missioni pubbliche (esponeva le coordinate esatte); il tab Globale legge solo da RPC `list_public_missions` (lat/lng arrotondate a 3 decimali ≈ 100 m, nickname, niente slug né id utenti) e `count_public_missions`. Segnalazioni con RPC `report_mission` (una per utente); una missione con 3 segnalazioni sparisce da Globale.
- Fase 6: cluster con supercluster sui marker HTML (ricalcolati a fine pan/zoom); clic sul cluster = zoom. "Vicino a me" = entro 5 km dalla posizione del browser.
- Fase 7: lo scatto è ridisegnato su canvas (lib/drawCard.ts: card e banner), non è uno screenshot del DOM; il banner live usa la stessa funzione, così anteprima e foto coincidono. Fotogramma ritagliato alle proporzioni dell'area foto (come object-cover), max 1920 px; frontale specchiata come nell'anteprima; WASTED = grigio calcolato a mano (ctx.filter non c'è su tutti i Safari). Sul video la card si riduce (≤ 62% larghezza / 42% altezza dell'area) per lasciare spazio al banner; si trascina con dito, mouse o frecce.
- Fase 7: MODIFICA cambia titolo, nota, luogo e cuori solo per la foto (la missione salvata non cambia). ?missione=slug preseleziona la missione e la modalità MISSIONE COMPIUTA. "Usa come prova" passa il file in memoria (lib/proofHandoff.ts) a /m/slug?prova=1. Nessun upload dalla Fotocamera. Testato in Playwright con fotocamera finta di Chromium, file dal dispositivo e permesso negato.
- Fase 7: su schermi sotto 400 px le icone dei tab nella barra in alto sono nascoste (con il contatore Globale le tab finivano sotto il chip utente).
- Fase 8: hosting cambiato da cPanel/FTP a Cloudflare Pages su richiesta dell'utente (2026-12-12): gratis, HTTPS automatico, build dal repo GitHub. Niente workflow GitHub Actions né .htaccess. Le variabili VITE_SUPABASE_* stanno nelle impostazioni del progetto Pages (lette solo in build). L'utente ha creato il progetto come Worker (Workers Builds, ora proposto da Cloudflare per i nuovi progetti Git): aggiunto wrangler.jsonc con soli file statici e fallback SPA; il nome `missionigta6` deve coincidere con quello del Worker.
- Fase 9: toast "Sei offline…" / "Di nuovo online" (hook useOfflineToast in AppShell). Campo link del riquadro di condivisione portato a 16 px. Le chip filtro di Globale scorrono in orizzontale dentro il loro contenitore (voluto, la pagina non scorre).
- Fase 9, rilettura SPEC: differenze volute e documentate sopra: centro mappa Sesto San Giovanni (richiesta utente), Photon con lang=default (il server pubblico rifiuta lang=it), SELECT pubblico solo via RPC con coordinate arrotondate (privacy §7), hosting Cloudflare invece di cPanel (richiesta utente). Restano avvisi lint non bloccanti (set-state-in-effect, MapMarker).

## Extra requests
- 2026-12-12: città principale / centro predefinito della mappa = Sesto San Giovanni (MI), 45.5336, 9.2342 (al posto di Roma, §3). Anche i dati finti sono spostati lì.
- [x] 2026-12-12: campo PER con scelta di un profilo registrato (solo nickname): la missione viene assegnata a quell'account (assignee_id), resta "open" finché non accetta; solo lui può accettarla. Testo libero sempre possibile. Migration `003_assign_profile.sql`.
- [x] 2026-12-12: pulsanti per condividere il link dopo la creazione (riquadro "Missione creata" con Condividi / Copia link) e icona Condividi su ogni riga di Le mie missioni.
- [x] 2026-12-12: ricerca luoghi più precisa per gli indirizzi con civico (es. via Timavo 150, via Como 25 a Sesto San Giovanni) → vedi Decisions (bias locale, Nominatim su richiesta, civico approssimato sulla via).
- [x] 2026-12-13: fine missione: foto facoltativa con "CONCLUDI SENZA FOTO" sempre visibile, conferma dopo la foto, dialogo centrato e scorrevole (su iPhone il foglio in basso finiva sotto la barra di Safari), errori mostrati nel dialogo (prima il toast restava sotto), foto ridotta a 1600 px JPEG prima del caricamento (limite 10 MB del bucket).
- [x] 2026-12-13: luogo "Casa" per la scelta rapida in DOVE. Salvato per account in Supabase (tabella saved_places, solo il proprietario lo vede), non nel codice: il repo è pubblico. Si imposta una volta con "Salva questo punto come Casa" (indirizzo modificabile, es. Via Timavo 200). Migration 005.
- [x] 2026-12-13: PER come menu a tendina con tutti i profili registrati (più "Scrivi un nome…" per il testo libero).
- [x] 2026-12-13: email al destinatario quando una missione gli viene assegnata: trigger su missions → pg_net → API Brevo, chiave e mittente nel Vault di Supabase (docs/EMAIL.md). Testato su Postgres locale con pg_net e Vault simulati; l'invio reale lo verifica l'utente.
- [x] 2026-12-13: email inviate dal Gmail dell'utente invece che da Brevo (app usata solo in due): trigger → pg_net → web app Google Apps Script (MailApp, gira col suo account) protetta da parola segreta; URL e segreto nel Vault. Niente SMTP (pg_net parla solo HTTP) né password per app. Migration 006, script in docs/apps-script/Code.gs.
- [x] 2026-12-13: accesso con la sola email (scelta dell'utente: app per due, niente di privato). Sotto c'è una password fissa ricavata dall'email (signInWithPassword, signUp se manca); i profili creati prima vengono attivati una volta col codice email, poi l'app imposta la password da sola. Rischio accettato: chi conosce l'URL e un'email entra in quel profilo; consigliato disattivare le nuove iscrizioni in Supabase dopo aver creato i due profili.
- [x] 2026-12-13: cambio profilo rapido: i profili usati sul dispositivo restano memorizzati (refresh token in localStorage, lib/savedAccounts.ts); menu utente → "Passa a …" / "Aggiungi profilo"; "Esci" toglie il profilo dall'elenco (signOut locale).
- [x] 2026-12-13: tab Globale disattivato ma non eliminato: interruttore `FEATURES.globale` in src/config/features.ts (nasconde tab, toggle PRIVATA/PUBBLICA e conteggio; /globale reindirizza a /; le nuove missioni sono private).
- [x] 2026-12-13: modifica delle missioni anche dopo l'accettazione (titolo, luogo, categoria, cuori, nota); stato, destinatario, date e foto restano protetti dal trigger; compiute/fallite non modificabili. Migration 007 (a).
- [x] 2026-12-13: pagina Accedi con scelta diretta del profilo ("Chi sei?"), via RPC login_profiles (nickname + email visibili a chiunque apra il sito: scelta esplicita dell'utente, sicurezza non richiesta). Migration 007 (b).

