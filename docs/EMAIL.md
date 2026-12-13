# Email "Nuova missione per te" (dal tuo Gmail)

Quando assegni una missione a un profilo registrato (campo PER), il database avvisa un piccolo script Google che manda l'email **dal tuo account Gmail**. Niente password Gmail salvate da nessuna parte, niente servizi esterni: è gratis (fino a 100 email al giorno).

Finché i passi qui sotto non sono fatti, le missioni funzionano normalmente ma non parte nessuna email. (La configurazione Brevo della prima versione non serve più.)

## 1. Migration
Supabase → **SQL Editor**: esegui `005_casa_e_email.sql` (se non l'hai già fatto) e poi `006_email_gmail.sql`.
Se dà errore su `pg_net`: **Database → Extensions** → attiva `pg_net`, poi riesegui.

## 2. Lo script Google (5 minuti)
1. Vai su https://script.google.com con il tuo account Gmail → **Nuovo progetto**. Chiamalo "Missioni email".
2. Cancella il contenuto e incolla tutto il file `docs/apps-script/Code.gs`.
3. Nella riga `const SEGRETO = '...'` metti una parola lunga inventata (es. `cuore-razzo-7429-limone`). Salva (icona dischetto).
4. In alto scegli la funzione **prova** e premi **Esegui**. Google chiede i permessi: *Rivedi autorizzazioni* → il tuo account → *Avanzate* → *Vai a Missioni email (non sicuro)* → *Consenti*. (L'avviso compare perché lo script è tuo e non è verificato da Google: è normale.) Ti arriva l'email "Missioni: prova email".
5. **Esegui il deployment → Nuovo deployment** → ingranaggio → **App web**:
   - Esegui come: **Me**
   - Chi ha accesso: **Chiunque**
   - **Esegui il deployment** → copia l'**URL dell'app web** (finisce con `/exec`).
6. Controllo: apri quell'URL nel browser. Deve comparire "Missioni email attivo, versione 2". Se vedi un errore o una versione vecchia, il deployment non è aggiornato (vedi sotto).

## 3. Segreti in Supabase
SQL Editor, esegui sostituendo i valori (restano solo nel Vault di Supabase, non vanno nel codice né in chat):
```sql
select vault.create_secret('https://script.google.com/macros/s/.../exec', 'missioni_mail_webhook');
select vault.create_secret('la-stessa-parola-segreta-dello-script', 'missioni_mail_secret');
select vault.create_secret('https://missionigta6.TUO-SOTTODOMINIO.workers.dev', 'missioni_site_url');
```
Per cambiare un valore più avanti:
```sql
select vault.update_secret((select id from vault.secrets where name = 'missioni_mail_webhook'), 'nuovo-valore');
```
**Ogni volta che modifichi lo script** (anche solo la parola segreta) devi ripubblicarlo: **Esegui il deployment → Gestisci deployment → matita → Versione: Nuova versione → Esegui il deployment**. L'URL resta lo stesso; senza questo passaggio Google continua a usare la versione vecchia.

## 4. Prova
Crea una missione e nel campo PER scegli il profilo della tua ragazza: entro qualche secondo le arriva "Nuova missione per te: …" dal tuo indirizzo Gmail.
Non arriva niente? In SQL Editor: `select status_code, content from net._http_response order by created desc limit 5;`
- `negato` = la parola segreta nello script e nel Vault non coincidono;
- `... is not defined` = nello script la parola segreta è scritta senza apici: deve essere `const SEGRETO = 'LaTuaParola';`, poi Nuova versione del deployment;
- nessuna riga = segreti mancanti o PER scritto a mano;
- 302 è normale (Google reindirizza dopo aver eseguito lo script).

## Quando parte (e quando no)
- Parte: missione nuova con PER = profilo registrato, oppure missione aperta riassegnata a un altro profilo.
- Non parte: PER scritto a mano (es. "Lui"), quando qualcuno accetta da solo una missione dal link, modifiche al testo.
