-- =====================================================================
-- 007 (a): il creatore può modificare la missione anche dopo che è stata
-- accettata (titolo, luogo, categoria, cuori, nota). Restano bloccati:
-- stato, destinatario (dopo l'accettazione), date e foto prova, che
-- cambiano solo con le RPC accept_mission / finish_mission.
-- Missioni compiute o fallite: non modificabili. Idempotente.
-- =====================================================================

drop policy if exists "missions_update_creator_open" on public.missions;
drop policy if exists "missions_update_creator" on public.missions;
create policy "missions_update_creator" on public.missions
  for update to authenticated
  using (creator_id = auth.uid() and status in ('open', 'accepted'))
  with check (
    creator_id = auth.uid()
    and status in ('open', 'accepted')
    and (assignee_id is null or assignee_id <> auth.uid())
  );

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
  -- modifiche dirette dall'app (non dalle RPC security definer)
  if current_user in ('authenticated', 'anon') then
    new.status := old.status;
    new.accepted_at := old.accepted_at;
    new.completed_at := old.completed_at;
    new.proof_photo_path := old.proof_photo_path;
    if old.status <> 'open' then
      new.assignee_id := old.assignee_id;
    end if;
  end if;
  return new;
end;
$$;

-- =====================================================================
-- 007 (b): scelta rapida del profilo nella pagina di accesso.
-- Scelta dell'utente (app per due, sicurezza non richiesta): chiunque
-- apra il sito vede nickname ed email dei profili e può entrare.
-- =====================================================================
create or replace function public.login_profiles()
returns table (nickname text, email text)
language sql
stable
security definer
set search_path = ''
as $$
  select p.nickname, u.email::text
    from public.profiles p
    join auth.users u on u.id = p.id
   where p.nickname is not null and u.email is not null
   order by p.nickname;
$$;

revoke all on function public.login_profiles() from public;
grant execute on function public.login_profiles() to anon, authenticated;
