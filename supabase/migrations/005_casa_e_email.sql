-- =====================================================================
-- 005: luoghi salvati ("Casa") ed email al destinatario di una missione
-- Idempotente: si può eseguire più volte.
-- =====================================================================

-- ---------------------------------------------------------------------
-- LUOGHI SALVATI: ogni account vede e modifica solo i propri
-- (l'indirizzo di casa non va nel codice: il repo è pubblico)
-- ---------------------------------------------------------------------
create table if not exists public.saved_places (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles (id) on delete cascade default auth.uid(),
  label text not null check (char_length(label) between 1 and 20),
  place_name text not null check (char_length(place_name) between 1 and 200),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  created_at timestamptz not null default now(),
  unique (owner_id, label)
);

alter table public.saved_places enable row level security;

drop policy if exists "saved_places_owner" on public.saved_places;
create policy "saved_places_owner" on public.saved_places
  for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid());

grant select, insert, update, delete on public.saved_places to authenticated;
revoke all on public.saved_places from anon;

-- ---------------------------------------------------------------------
-- EMAIL "NUOVA MISSIONE PER TE"
-- Quando una missione viene assegnata a un profilo (campo PER), parte
-- un'email al destinatario tramite l'API di Brevo (piano gratuito).
-- Serve: pg_net (chiamate HTTP dal database) + 3 segreti nel Vault:
--   brevo_api_key, missioni_sender_email, missioni_site_url
-- Se i segreti mancano non succede nulla (nessun errore).
-- ---------------------------------------------------------------------
create extension if not exists pg_net with schema extensions;

create or replace function public.notify_assignee()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_email text;
  v_key text;
  v_from text;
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
    select decrypted_secret into v_key from vault.decrypted_secrets where name = 'brevo_api_key';
    select decrypted_secret into v_from from vault.decrypted_secrets where name = 'missioni_sender_email';
    select decrypted_secret into v_site from vault.decrypted_secrets where name = 'missioni_site_url';
    if v_email is null or v_key is null or v_from is null or v_site is null then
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
      url := 'https://api.brevo.com/v3/smtp/email',
      headers := jsonb_build_object('api-key', v_key, 'Content-Type', 'application/json', 'Accept', 'application/json'),
      body := jsonb_build_object(
        'sender', jsonb_build_object('name', 'Missioni', 'email', v_from),
        'to', jsonb_build_array(jsonb_build_object('email', v_email)),
        'subject', 'Nuova missione per te: ' || new.title,
        'htmlContent',
          '<div style="font-family:Arial,sans-serif;background:#141a30;color:#f3f4fb;padding:24px">'
          || '<div style="max-width:460px;margin:auto;background:#1b2240;border-top:3px solid #f46aa8;padding:20px">'
          || '<p style="color:#f46aa8;font-weight:bold;letter-spacing:1px;margin:0">NUOVA MISSIONE PER TE</p>'
          || '<h1 style="text-transform:uppercase;margin:8px 0 12px;font-size:28px">' || v_title || '</h1>'
          || '<p style="margin:0 0 20px"><span style="color:#f46aa8">+' || v_hearts || '</span> ' || v_sender || ' ti ha assegnato una missione.</p>'
          || '<a href="' || v_url || '" style="display:inline-block;background:#f46aa8;color:#141a30;font-weight:bold;text-decoration:none;padding:12px 20px">APRI LA MISSIONE</a>'
          || '</div></div>'
      )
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
