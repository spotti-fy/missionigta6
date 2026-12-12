-- =====================================================================
-- Missioni — 002_grants.sql
-- Permessi espliciti per l'API (anon / authenticated).
-- I progetti Supabase recenti possono non concedere più in automatico
-- i permessi sulle nuove tabelle: senza questi GRANT le RLS non bastano
-- e ogni lettura/scrittura fallisce con "permission denied".
-- Idempotente: si può rieseguire.
-- =====================================================================

grant usage on schema public to anon, authenticated;

-- profiles: nickname leggibili da tutti, ognuno scrive solo il proprio (RLS)
grant select on table public.profiles to anon, authenticated;
grant insert, update on table public.profiles to authenticated;

-- missions: lettura secondo RLS, scrittura solo utenti autenticati (RLS)
grant select on table public.missions to anon, authenticated;
grant insert, update, delete on table public.missions to authenticated;

-- reports: solo utenti autenticati
grant select, insert on table public.reports to authenticated;

-- RPC
grant execute on function public.get_mission_by_slug(text) to anon, authenticated;
grant execute on function public.accept_mission(text) to authenticated;
grant execute on function public.finish_mission(text, text, text) to authenticated;
grant execute on function public.get_my_stats() to authenticated;
