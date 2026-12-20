-- Away days (20.12.2026): Vacation or Day off ranges.
-- Iane (logged in) manages them; Mika and Annina see only Vacation, through their private link.
-- Run once in Supabase: SQL Editor > New query > paste > Run.
create table if not exists public.away_days (
  id uuid default gen_random_uuid() primary key,
  start_date date not null,
  end_date date not null,
  kind text not null check (kind in ('vacation','dayoff')),
  created_at timestamp with time zone default now() not null,
  check (end_date >= start_date)
);
alter table public.away_days enable row level security;
drop policy if exists "iane away" on public.away_days;
create policy "iane away" on public.away_days as permissive for all to authenticated using (true) with check (true);
grant select, insert, update, delete on public.away_days to authenticated;

create or replace function public.viewer_away(p_token text)
 returns setof away_days
 language sql
 stable security definer
 set search_path to 'public'
as $function$
  select * from away_days where kind = 'vacation' and viewer_ok(p_token);
$function$;
grant execute on function public.viewer_away to anon;
grant execute on function public.viewer_away to authenticated;
