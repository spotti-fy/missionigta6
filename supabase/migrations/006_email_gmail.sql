-- =====================================================================
-- 006: email "Nuova missione per te" inviate dal tuo Gmail
-- Sostituisce l'invio via Brevo della 005: il database chiama un piccolo
-- script Google Apps Script (web app, gira col tuo account Gmail) che
-- spedisce l'email con MailApp. Nessuna password Gmail da nessuna parte.
-- Segreti nel Vault: missioni_mail_webhook (URL /exec dello script),
-- missioni_mail_secret (parola segreta uguale a quella nello script),
-- missioni_site_url. Se mancano, non parte nulla (nessun errore).
-- Richiede la 005 (tabella saved_places, pg_net). Idempotente.
-- =====================================================================
create extension if not exists pg_net with schema extensions;

create or replace function public.notify_assignee()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_hook text;
  v_secret text;
  v_site text;
  v_sender text;
  v_title text;
  v_hearts text;
  v_url text;
begin
  -- solo assegnazioni fatte da un altro (non quando accetto io)
  if new.assignee_id is null
     or new.status <> 'open'
     or new.assignee_id = new.creator_id
     or new.assignee_id = auth.uid()
     or (tg_op = 'UPDATE' and old.assignee_id is not distinct from new.assignee_id) then
    return new;
  end if;

  begin
    select email into v_email from auth.users where id = new.assignee_id;
    select decrypted_secret into v_hook from vault.decrypted_secrets where name = 'missioni_mail_webhook';
    select decrypted_secret into v_secret from vault.decrypted_secrets where name = 'missioni_mail_secret';
    select decrypted_secret into v_site from vault.decrypted_secrets where name = 'missioni_site_url';
    if v_email is null or v_hook is null or v_secret is null or v_site is null then
      return new;
    end if;

    select coalesce(nullif(new.sender_name, ''), p.nickname, 'Qualcuno') into v_sender
      from public.profiles p where p.id = new.creator_id;
    v_sender := coalesce(v_sender, nullif(new.sender_name, ''), 'Qualcuno');
    v_title := replace(replace(replace(new.title, '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
    v_sender := replace(replace(replace(v_sender, '&', '&amp;'), '<', '&lt;'), '>', '&gt;');
    v_hearts := repeat('♥', new.reward);
    v_url := rtrim(v_site, '/') || '/m/' || new.slug;

    perform net.http_post(
      url := v_hook,
      headers := jsonb_build_object('Content-Type', 'application/json'),
      body := jsonb_build_object(
        'secret', v_secret,
        'to', v_email,
        'subject', 'Nuova missione per te: ' || new.title,
        'html',
          '<div style="font-family:Arial,sans-serif;background:#141a30;color:#f3f4fb;padding:24px">'
          || '<div style="max-width:460px;margin:auto;background:#1b2240;border-top:3px solid #f46aa8;padding:20px">'
          || '<p style="color:#f46aa8;font-weight:bold;letter-spacing:1px;margin:0">NUOVA MISSIONE PER TE</p>'
          || '<h1 style="text-transform:uppercase;margin:8px 0 12px;font-size:28px">' || v_title || '</h1>'
          || '<p style="margin:0 0 20px"><span style="color:#f46aa8">+' || v_hearts || '</span> ' || v_sender || ' ti ha assegnato una missione.</p>'
          || '<a href="' || v_url || '" style="display:inline-block;background:#f46aa8;color:#141a30;font-weight:bold;text-decoration:none;padding:12px 20px">APRI LA MISSIONE</a>'
          || '</div></div>'
      ),
      timeout_milliseconds := 10000
    );
  exception when others then
    -- l'email non deve mai bloccare il salvataggio della missione
    raise warning 'notify_assignee: %', sqlerrm;
  end;
  return new;
end;
$$;

revoke all on function public.notify_assignee() from public, anon, authenticated;

drop trigger if exists missions_notify_assignee on public.missions;
create trigger missions_notify_assignee
  after insert or update of assignee_id on public.missions
  for each row execute function public.notify_assignee();
