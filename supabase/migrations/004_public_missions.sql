-- =====================================================================
-- Missioni — 004_public_missions.sql   (Fase 6, tab Globale)
-- Privacy (§7): le missioni pubbliche si leggono solo tramite RPC, con
-- coordinate arrotondate (~100 m), nome del luogo e nickname; mai id utenti
-- o email. Il link condiviso /m/{slug} continua a usare get_mission_by_slug.
-- Idempotente: si può rieseguire.
-- =====================================================================

-- SELECT diretto sulla tabella: solo creatore e destinatario
-- (prima includeva anche visibility = 'public', che esponeva le coordinate esatte)
drop policy if exists "missions_select" on public.missions;
create policy "missions_select" on public.missions
  for select to anon, authenticated
  using (creator_id = auth.uid() or assignee_id = auth.uid());

-- Missioni nascoste dopo 3 segnalazioni di utenti diversi
create or replace function public.mission_is_hidden(p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select (select count(*) from public.reports r where r.mission_id = p_id) >= 3;
$$;

-- Elenco missioni pubbliche, più recenti prima
drop function if exists public.list_public_missions(int);
create function public.list_public_missions(p_limit int default 300)
returns table (
  id uuid,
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
  created_at timestamptz,
  reported_by_me boolean
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    m.id, m.title, m.category, m.reward, m.note, m.place_name,
    round(m.lat::numeric, 3)::double precision as lat,   -- ~110 m
    round(m.lng::numeric, 3)::double precision as lng,   -- ~80 m a queste latitudini
    m.for_label,
    coalesce(m.sender_name, c.nickname, 'Qualcuno') as sender_name,
    m.status, m.created_at,
    exists (select 1 from public.reports r where r.mission_id = m.id and r.reporter_id = auth.uid()) as reported_by_me
  from public.missions m
  left join public.profiles c on c.id = m.creator_id
  where m.visibility = 'public'
    and not public.mission_is_hidden(m.id)
  order by m.created_at desc
  limit least(greatest(coalesce(p_limit, 300), 1), 500);
$$;

drop function if exists public.count_public_missions();
create function public.count_public_missions()
returns int
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::int from public.missions m
  where m.visibility = 'public' and not public.mission_is_hidden(m.id);
$$;

-- Segnala una missione pubblica (una volta per utente)
create or replace function public.report_mission(p_mission_id uuid, p_reason text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then
    raise exception 'Devi accedere per segnalare' using errcode = '28000';
  end if;
  if not exists (select 1 from public.missions where id = p_mission_id and visibility = 'public') then
    raise exception 'Missione non trovata' using errcode = 'P0001';
  end if;
  insert into public.reports (mission_id, reporter_id, reason)
  values (p_mission_id, auth.uid(), left(coalesce(p_reason, ''), 300))
  on conflict (mission_id, reporter_id) do nothing;
end;
$$;

revoke all on function public.mission_is_hidden(uuid) from public, anon, authenticated;
revoke all on function public.list_public_missions(int) from public;
revoke all on function public.count_public_missions() from public;
revoke all on function public.report_mission(uuid, text) from public, anon;
grant execute on function public.list_public_missions(int) to anon, authenticated;
grant execute on function public.count_public_missions() to anon, authenticated;
grant execute on function public.report_mission(uuid, text) to authenticated;
