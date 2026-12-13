/**
 * Missioni — invio email "Nuova missione per te" dal tuo Gmail.
 * Da incollare in https://script.google.com (vedi docs/EMAIL.md).
 * Sostituisci SEGRETO con una parola lunga a caso: la stessa va nel Vault di Supabase
 * come missioni_mail_secret. Non pubblicare questo file con il segreto vero.
 */
const SEGRETO = 'CAMBIAMI-con-una-parola-lunga-a-caso'; // tra apici: 'LaTuaParola'
const VERSIONE = 2;

/** Apri l'URL /exec nel browser: se vedi questa scritta, il deployment è quello giusto. */
function doGet() {
  return ContentService.createTextOutput('Missioni email attivo, versione ' + VERSIONE);
}

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret !== SEGRETO) return ContentService.createTextOutput('negato');
    if (!d.to || !d.subject || !d.html) return ContentService.createTextOutput('dati mancanti');
    MailApp.sendEmail({ to: d.to, subject: d.subject, htmlBody: d.html, name: 'Missioni' });
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('errore: ' + err);
  }
}

/** Esegui questa una volta dall'editor: chiede i permessi e ti manda un'email di prova. */
function prova() {
  MailApp.sendEmail({
    to: Session.getActiveUser().getEmail(),
    subject: 'Missioni: prova email',
    htmlBody: '<b>Funziona!</b> Le email delle missioni partiranno da questo account.',
    name: 'Missioni',
  });
}
