# Email "Nuova missione per te"

Quando assegni una missione a un profilo registrato (campo PER), il database manda un'email al destinatario con il link alla missione. L'invio parte da Supabase (estensione `pg_net`) verso l'API di **Brevo**: gratis fino a 300 email al giorno, nessun server da gestire.

Finché i passi qui sotto non sono fatti, le missioni funzionano normalmente ma non parte nessuna email.

## 1. Migration
Supabase → **SQL Editor** → incolla ed esegui `supabase/migrations/005_casa_e_email.sql`.
Se dà errore su `pg_net`: **Database → Extensions** → attiva `pg_net`, poi riesegui.

## 2. Account Brevo (5 minuti)
1. Registrati gratis su https://www.brevo.com.
2. **Mittenti** (Senders, dal menu account → *Senders, Domains & Dedicated IPs*) → **Aggiungi un mittente** con la tua email (es. Gmail) → conferma il codice che ti arriva.
3. **SMTP & API** → scheda **API Keys** → **Generate a new API key** → copiala (inizia con `xkeysib-`).

## 3. Segreti in Supabase
SQL Editor, esegui (sostituisci i valori; la chiave resta solo nel Vault di Supabase, non va nel codice né in chat):
```sql
select vault.create_secret('xkeysib-LA-TUA-CHIAVE', 'brevo_api_key');
select vault.create_secret('la-tua-email-verificata@gmail.com', 'missioni_sender_email');
select vault.create_secret('https://missionigta6.TUO-SOTTODOMINIO.workers.dev', 'missioni_site_url');
```
Per cambiare un valore più avanti:
```sql
select vault.update_secret((select id from vault.secrets where name = 'brevo_api_key'), 'nuovo-valore');
```

## 4. Prova
Crea una missione e nel campo PER scegli un altro profilo. Entro qualche secondo arriva l'email "Nuova missione per te: …".
- Controlla anche **Spam/Promozioni**: con un mittente Gmail inviato da Brevo può finire lì. Segna "Non è spam" la prima volta.
- Non arriva niente? In SQL Editor: `select status_code, content from net._http_response order by created desc limit 5;` mostra la risposta di Brevo (es. 401 = chiave sbagliata, 400 = mittente non verificato).

## Quando parte (e quando no)
- Parte: missione nuova con PER = profilo registrato, oppure missione aperta riassegnata a un altro profilo.
- Non parte: PER scritto a mano (es. "Lui"), quando qualcuno accetta da solo una missione dal link, modifiche al testo.

## Limiti e alternative
- Mittente Gmail: funziona ma rischia lo spam. Con un dominio tuo autenticato in Brevo le email arrivano in posta in arrivo.
- 300 email al giorno nel piano gratuito di Brevo.
