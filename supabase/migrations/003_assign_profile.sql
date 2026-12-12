-- =====================================================================
-- Missioni — 003_assign_profile.sql
-- Richiesta extra: nel campo "PER" si può scegliere un profilo registrato.
-- La missione nasce già assegnata a quell'account (assignee_id) ma resta
-- "open" finché il destinatario non la accetta.
-- Idempotente: si può rieseguire.
-- =====================================================================

-- INSERT: il creatore può indicare subito un destinatario (non se stesso)
drop policy if exists "missions_insert" on public.missions;
create policy "missions_insert" on public.missions
  for insert to authenticated
  with check (
    creator_id = auth.uid()
    and status = 'open'
    and (assignee_id is null or assignee_id <> auth.uid())
  );

-- UPDATE: il creatore modifica finché la missione è aperta, destinatario compreso
drop policy if exists "missions_update_creator_open" on public.missions;
create policy "missions_update_creator_open" on public.missions
  for update to authenticated
  using (creator_id = auth.uid() and status = 'open')
  with check (
    creator_id = auth.uid()
    and status = 'open'
    and (assignee_id is null or assignee_id <> auth.uid())
  );

-- Accetta: chiunque col link se non c'è destinatario, altrimenti solo il destinatario scelto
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
     and status = 'open'
     and (assignee_id is null or assignee_id = auth.uid())
     and creator_id <> auth.uid()
  returning id into v_id;

  if v_id is null then
    raise exception 'Missione non disponibile: già accettata, assegnata a qualcun altro, chiusa, oppure è una tua missione' using errcode = 'P0001';
  end if;
  return v_id;
end;
$$;

revoke all on function public.accept_mission(text) from public, anon;
grant execute on function public.accept_mission(text) to authenticated;

-- Ricerca nickname veloce
create index if not exists profiles_nickname_idx on public.profiles (lower(nickname));
