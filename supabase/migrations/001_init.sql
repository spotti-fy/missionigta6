-- =====================================================================
-- Missioni — 001_init.sql
-- Schema iniziale: profili, missioni, segnalazioni, RLS, RPC, storage, realtime.
-- Idempotente: si può rieseguire senza errori.
-- Eseguire in Supabase → SQL Editor.
-- =====================================================================

-- ---------------------------------------------------------------------
-- PROFILES
-- ---------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  nickname text check (nickname is null or char_length(btrim(nickname)) between 1 and 20),
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- I nickname sono pubblici (servono sulle card e nel tab Globale). Mai email.
drop policy if exists "profiles_select_all" on public.profiles;
create policy "profiles_select_all" on public.profiles
  for select to anon, authenticated using (true);

-- inserimento del proprio profilo (di solito lo fa il trigger, questo è un paracadute)
drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated
  with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

-- Riga profilo creata automaticamente alla registrazione
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Profili per eventuali utenti già esistenti
insert into public.profiles (id)
select id from auth.users
on conflict (id) do nothing;

-- ---------------------------------------------------------------------
-- MISSIONS
-- ---------------------------------------------------------------------
create table if not exists public.missions (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]{8}$'),
  creator_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  assignee_id uuid references public.profiles (id) on delete set null,
  for_label text not null default 'Lui' check (char_length(for_label) between 1 and 20),
  sender_name text check (sender_name is null or char_length(sender_name) between 1 and 20),
  title text not null check (char_length(btrim(title)) between 1 and 40),
  place_name text not null default '' check (char_length(place_name) <= 200),
  lat double precision not null check (lat between -90 and 90),
  lng double precision not null check (lng between -180 and 180),
  category text not null check (category in ('commissioni','fitness','guida','shopping','cibo','appuntamenti','regali','casa')),
  reward int not null default 1 check (reward between 1 and 3),
  note text check (note is null or char_length(note) <= 160),
  visibility text not null default 'private' check (visibility in ('private','public')),
  status text not null default 'open' check (status in ('open','accepted','completed','failed')),
  proof_photo_path text,
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  completed_at timestamptz
);

-- colonna aggiunta dopo la prima versione: garantisce che esista anche su tabelle vecchie
alter table public.missions add column if not exists sender_name text;

create index if not exists missions_creator_idx on public.missions (creator_id);
create index if not exists missions_assignee_idx on public.missions (assignee_id);
create index if not exists missions_public_idx on public.missions (visibility, created_at desc);

alter table public.missions enable row level security;

-- SELECT: creatore, assegnatario o missione pubblica
drop policy if exists "missions_select" on public.missions;
create policy "missions_select" on public.missions
  for select to anon, authenticated
  using (
    visibility = 'public'
    or creator_id = auth.uid()
    or assignee_id = auth.uid()
  );

-- INSERT: utente autenticato, creator = me, missione nuova
drop policy if exists "missions_insert" on public.missions;
create policy "missions_insert" on public.missions
  for insert to authenticated
  with check (
    creator_id = auth.uid()
    and status = 'open'
    and assignee_id is null
  );

-- UPDATE: il creatore modifica finché la missione è aperta.
-- (accettazione e completamento passano dalle RPC qui sotto)
drop policy if exists "missions_update_creator_open" on public.missions;
create policy "missions_update_creator_open" on public.missions
  for update to authenticated
  using (creator_id = auth.uid() and status = 'open')
  with check (creator_id = auth.uid() and status = 'open' and assignee_id is null);

-- DELETE: solo il creatore
drop policy if exists "missions_delete_creator" on public.missions;
create policy "missions_delete_creator" on public.missions
  for delete to authenticated
  using (creator_id = auth.uid());

-- Campi immutabili dopo la creazione
create or replace function public.missions_protect_fields()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.id := old.id;
  new.slug := old.slug;
  new.creator_id := old.creator_id;
  new.created_at := old.created_at;
  return new;
end;
$$;

drop trigger if exists missions_protect_fields on public.missions;
create trigger missions_protect_fields
  before update on public.missions
  for each row execute function public.missions_protect_fields();

-- ---------------------------------------------------------------------
-- RPC
-- ---------------------------------------------------------------------

-- Missione da link condiviso: solo i campi della card, funziona anche senza login
drop function if exists public.get_mission_by_slug(text);
create function public.get_mission_by_slug(p_slug text)
returns table (
  id uuid,
  slug text,
  title text,
  category text,
  reward int,
  note text,
  place_name text,
  lat double precision,
  lng double precision,
  for_label text,
  sender_name text,
  status text,
  visibility text,
  created_at timestamptz,
  accepted_at timestamptz,
  completed_at timestamptz,
  has_assignee boolean,
  is_creator boolean,
  is_assignee boolean,
  assignee_nickname text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    m.id, m.slug, m.title, m.category, m.reward, m.note, m.place_name, m.lat, m.lng,
    m.for_label,
    coalesce(m.sender_name, c.nickname, 'Qualcuno') as sender_name,
    m.status, m.visibility, m.created_at, m.accepted_at, m.completed_at,
    m.assignee_id is not null as has_assignee,
    coalesce(m.creator_id = auth.uid(), false) as is_creator,
    coalesce(m.assignee_id = auth.uid(), false) as is_assignee,
    a.nickname as assignee_nickname
  from public.missions m
  left join public.profiles c on c.id = m.creator_id
  left join public.profiles a on a.id = m.assignee_id
  where m.slug = p_slug
  limit 1;
$$;

revoke all on function public.get_mission_by_slug(text) from public;
grant execute on function public.get_mission_by_slug(text) to anon, authenticated;

-- Accetta missione: assegnatario = me, se non ne ha già uno
create or replace function public.accept_mission(p_slug text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Devi accedere per accettare la missione' using errcode = '28000';
  end if;

  update public.missions
     set assignee_id = auth.uid(),
         status = 'accepted',
         accepted_at = now()
   where slug = p_slug
     and assignee_id is null
     and status = 'open'
     and creator_id <> auth.uid()
  returning id into v_id;

  if v_id is null then
    raise exception 'Missione non disponibile: già accettata, chiusa, oppure è una tua missione' using errcode = 'P0001';
  end if;
  return v_id;
end;
$$;

revoke all on function public.accept_mission(text) from public, anon;
grant execute on function public.accept_mission(text) to authenticated;

-- Concludi missione (solo assegnatario): completed / failed + foto prova opzionale
create or replace function public.finish_mission(p_slug text, p_status text, p_proof_path text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Devi accedere' using errcode = '28000';
  end if;
  if p_status not in ('completed', 'failed') then
    raise exception 'Stato non valido' using errcode = '22023';
  end if;

  update public.missions
     set status = p_status,
         completed_at = now(),
         proof_photo_path = coalesce(p_proof_path, proof_photo_path)
   where slug = p_slug
     and assignee_id = auth.uid()
     and status = 'accepted'
  returning id into v_id;

  if v_id is null then
    raise exception 'Non puoi concludere questa missione' using errcode = 'P0001';
  end if;
  return v_id;
end;
$$;

revoke all on function public.finish_mission(text, text, text) from public, anon;
grant execute on function public.finish_mission(text, text, text) to authenticated;

-- Statistiche profilo (rispetta RLS: vede solo le mie missioni)
create or replace function public.get_my_stats()
returns table (hearts_earned int, completed int, failed int, hearts_given int)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    coalesce(sum(reward) filter (where assignee_id = auth.uid() and status = 'completed'), 0)::int,
    count(*) filter (where assignee_id = auth.uid() and status = 'completed')::int,
    count(*) filter (where assignee_id = auth.uid() and status = 'failed')::int,
    coalesce(sum(reward) filter (where creator_id = auth.uid() and status = 'completed'), 0)::int
  from public.missions
  where assignee_id = auth.uid() or creator_id = auth.uid();
$$;

revoke all on function public.get_my_stats() from public, anon;
grant execute on function public.get_my_stats() to authenticated;

-- ---------------------------------------------------------------------
-- REPORTS (segnalazioni missioni pubbliche)
-- ---------------------------------------------------------------------
create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  mission_id uuid not null references public.missions (id) on delete cascade,
  reporter_id uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  reason text not null default '' check (char_length(reason) <= 300),
  created_at timestamptz not null default now(),
  unique (mission_id, reporter_id)
);

alter table public.reports enable row level security;

drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own" on public.reports
  for insert to authenticated
  with check (reporter_id = auth.uid());

drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own" on public.reports
  for select to authenticated
  using (reporter_id = auth.uid());

-- ---------------------------------------------------------------------
-- STORAGE: bucket privato "proofs"
-- Percorso file: {mission_id}/{nome-file}
-- ---------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('proofs', 'proofs', false, 10485760, array['image/jpeg', 'image/png', 'image/webp', 'image/heic'])
on conflict (id) do nothing;

-- Carica: solo l'assegnatario della missione, mentre è accettata
drop policy if exists "proofs_insert_assignee" on storage.objects;
create policy "proofs_insert_assignee" on storage.objects
  for insert to authenticated
  with check (
    bucket_id = 'proofs'
    and exists (
      select 1 from public.missions m
      where m.id::text = (storage.foldername(name))[1]
        and m.assignee_id = auth.uid()
        and m.status = 'accepted'
    )
  );

-- Leggi (URL firmati): creatore e assegnatario
drop policy if exists "proofs_select_participants" on storage.objects;
create policy "proofs_select_participants" on storage.objects
  for select to authenticated
  using (
    bucket_id = 'proofs'
    and exists (
      select 1 from public.missions m
      where m.id::text = (storage.foldername(name))[1]
        and (m.creator_id = auth.uid() or m.assignee_id = auth.uid())
    )
  );

-- ---------------------------------------------------------------------
-- REALTIME sulle missioni
-- ---------------------------------------------------------------------
do $$
begin
  if not exists (
    select 1 from pg_publication_tables
    where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'missions'
  ) then
    alter publication supabase_realtime add table public.missions;
  end if;
end;
$$;
