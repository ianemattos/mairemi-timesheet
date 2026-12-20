-- Omairemi database setup, exported from the live Supabase project on 20.12.2026
-- with sql/export-schema.sql (structure only, no data).
-- Order: tables, row level security, policies, functions, grants, storage bucket.
--
-- Not in this file (set by hand in the Supabase dashboard, never committed):
--   * Iane's login: Authentication > Users.
--   * The private link tokens, rows in app_settings:
--     viewer_token (Mika), annina_token (Annina), calendar_token (calendar feed).
--   * app_settings has RLS on and no policy on purpose: only the
--     security definer functions below can read it.

create table public.active_shift (
  singleton boolean default true not null,
  started_at timestamp with time zone not null,
  constraint active_shift_pkey PRIMARY KEY (singleton),
  constraint active_shift_singleton_check CHECK (singleton)
);

create table public.app_settings (
  key text not null,
  value text not null,
  constraint app_settings_pkey PRIMARY KEY (key)
);

create table public.paid_months (
  month text not null,
  kind text not null,
  paid_at timestamp with time zone default now() not null,
  constraint paid_months_pkey PRIMARY KEY (month, kind),
  constraint paid_months_kind_check CHECK ((kind = ANY (ARRAY['salary'::text, 'receipts'::text])))
);

create table public.payment_details (
  singleton boolean default true not null,
  account_holder text,
  iban text,
  mobilepay text,
  constraint payment_details_pkey PRIMARY KEY (singleton),
  constraint payment_details_singleton_check CHECK (singleton)
);

create table public.receipts (
  id uuid default gen_random_uuid() not null,
  receipt_date date not null,
  receipt_time text default ''::text not null,
  place text not null,
  meal text default 'Snack'::text not null,
  for_who text default 'Maire & Remi'::text not null,
  amount numeric(8,2) not null,
  note text,
  photo_path text,
  paid_at timestamp with time zone,
  created_at timestamp with time zone default now(),
  iane_amount numeric(8,2),
  constraint receipts_pkey PRIMARY KEY (id)
);

create table public.shift_requests (
  id uuid default gen_random_uuid() not null,
  household text not null,
  work_date date not null,
  start_time text not null,
  end_time text not null,
  note text,
  status text default 'requested'::text not null,
  created_at timestamp with time zone default now() not null,
  constraint shift_requests_pkey PRIMARY KEY (id),
  constraint shift_requests_status_check CHECK ((status = ANY (ARRAY['requested'::text, 'accepted'::text, 'declined'::text, 'cancelled'::text, 'seen'::text])))
);

create table public.shifts (
  id uuid default gen_random_uuid() not null,
  kind text default 'work'::text not null,
  work_date date not null,
  start_time text,
  end_time text,
  notes text,
  total_hours numeric(8,4) not null,
  eve_bonus numeric(8,2) default 0 not null,
  night_bonus numeric(8,2) default 0 not null,
  sat_bonus numeric(8,2) default 0 not null,
  sun_bonus numeric(8,2) default 0 not null,
  tags text[] default '{}'::text[] not null,
  created_at timestamp with time zone default now() not null,
  household text,
  constraint shifts_pkey PRIMARY KEY (id),
  constraint shifts_kind_check CHECK ((kind = ANY (ARRAY['work'::text, 'sick'::text])))
);

alter table public.active_shift enable row level security;

alter table public.app_settings enable row level security;

alter table public.paid_months enable row level security;

alter table public.payment_details enable row level security;

alter table public.receipts enable row level security;

alter table public.shift_requests enable row level security;

alter table public.shifts enable row level security;

create policy "iane timer" on public.active_shift as permissive for all to authenticated using (true) with check (true);

create policy iane_all on public.paid_months as permissive for all to authenticated using (true) with check (true);

create policy iane_all on public.payment_details as permissive for all to authenticated using (true) with check (true);

create policy iane_all on public.receipts as permissive for all to authenticated using (true) with check (true);

create policy iane_all on public.shift_requests as permissive for all to authenticated using (true) with check (true);

create policy "iane shifts" on public.shifts as permissive for all to authenticated using (true) with check (true);

create policy receipts_iane on storage.objects as permissive for all to authenticated using ((bucket_id = 'receipts'::text)) with check ((bucket_id = 'receipts'::text));

CREATE OR REPLACE FUNCTION public.calendar_feed(p_token text)
 RETURNS "text/calendar"
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare
  r record; out text := ''; crlf text := E'\r\n';
  s timestamp; e timestamp; st text; en text; who text;
begin
  if not exists (select 1 from app_settings where key = 'calendar_token' and value = p_token) then
    raise exception 'not allowed';
  end if;
  out := 'BEGIN:VCALENDAR' || crlf || 'VERSION:2.0' || crlf || 'PRODID:-//Mairemi Care//Timesheet//EN' || crlf
      || 'CALSCALE:GREGORIAN' || crlf || 'X-WR-CALNAME:Mairemi Care shifts' || crlf || 'REFRESH-INTERVAL;VALUE=DURATION:PT1H' || crlf;
  for r in select * from shifts order by work_date loop
    who := case when coalesce(r.household,'') <> '' then ' (' || r.household || ')' else '' end;
    out := out || 'BEGIN:VEVENT' || crlf || 'UID:' || r.id::text || '@mairemi' || crlf
        || 'DTSTAMP:' || to_char(now() at time zone 'utc','YYYYMMDD"T"HH24MISS"Z"') || crlf;
    if r.kind = 'sick' or r.start_time is null then
      out := out || 'DTSTART;VALUE=DATE:' || to_char(r.work_date,'YYYYMMDD') || crlf
          || 'DTEND;VALUE=DATE:' || to_char(r.work_date + 1,'YYYYMMDD') || crlf
          || 'SUMMARY:Sick day' || crlf;
    else
      st := left(r.start_time::text,5); en := left(r.end_time::text,5);
      s := r.work_date + st::time; e := r.work_date + en::time;
      if e <= s then e := e + interval '1 day'; end if;
      out := out || 'DTSTART:' || to_char(s,'YYYYMMDD"T"HH24MISS') || crlf
          || 'DTEND:' || to_char(e,'YYYYMMDD"T"HH24MISS') || crlf
          || 'SUMMARY:Shift ' || st || '-' || en || who || crlf;
    end if;
    if coalesce(r.notes,'') <> '' then
      out := out || 'DESCRIPTION:' || replace(replace(r.notes, E'\n',' '), ',', '\,') || crlf;
    end if;
    out := out || 'END:VEVENT' || crlf;
  end loop;
  return out || 'END:VCALENDAR' || crlf;
end $function$
;

CREATE OR REPLACE FUNCTION public.calendar_token(p_token text DEFAULT NULL::text)
 RETURNS text
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if auth.uid() is null and not viewer_ok(p_token) then raise exception 'not allowed'; end if;
  return (select value from app_settings where key = 'calendar_token');
end $function$
;

CREATE OR REPLACE FUNCTION public.cancel_request(p_token text, p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  delete from shift_requests where id = p_id and household = viewer_who(p_token) and status = 'requested';
end $function$
;

CREATE OR REPLACE FUNCTION public.cancel_shift(p_token text, p_id uuid)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare s shifts; who text := viewer_who(p_token);
begin
  if who is null then raise exception 'not allowed'; end if;
  select * into s from shifts where id = p_id;
  if not found or s.household is distinct from who then raise exception 'not your shift'; end if;
  if s.start_time is null or (s.work_date + left(s.start_time::text,5)::time) <= (now() at time zone 'Europe/Helsinki') then
    raise exception 'shift already started';
  end if;
  delete from shifts where id = p_id;
  insert into shift_requests (household, work_date, start_time, end_time, note, status)
  values (who, s.work_date, left(s.start_time::text,5), left(s.end_time::text,5), s.notes, 'cancelled');
end $function$
;

CREATE OR REPLACE FUNCTION public.mark_paid(p_token text, p_month text, p_kind text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if viewer_who(p_token) is distinct from 'Mika' then raise exception 'not allowed'; end if;
  if p_kind not in ('salary','receipts') then raise exception 'bad kind'; end if;
  insert into paid_months (month, kind) values (p_month, p_kind) on conflict do nothing;
end $function$
;

CREATE OR REPLACE FUNCTION public.mark_receipts_paid(p_token text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
begin
  if viewer_who(p_token) is distinct from 'Mika' then raise exception 'not allowed'; end if;
  update receipts set paid_at = now() where paid_at is null;
end $function$
;

CREATE OR REPLACE FUNCTION public.request_shift(p_token text, p_date date, p_start text, p_end text, p_note text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
declare who text := viewer_who(p_token);
begin
  if who is null then raise exception 'not allowed'; end if;
  insert into shift_requests (household, work_date, start_time, end_time, note)
  values (who, p_date, p_start, p_end, nullif(p_note,''));
end $function$
;

CREATE OR REPLACE FUNCTION public.rls_auto_enable()
 RETURNS event_trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'pg_catalog'
AS $function$
DECLARE
  cmd record;
  tbl name;
BEGIN
  FOR cmd IN
    SELECT *
    FROM pg_event_trigger_ddl_commands()
    WHERE command_tag IN ('CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO')
      AND object_type IN ('table','partitioned table')
  LOOP
     IF cmd.schema_name IS NOT NULL AND cmd.schema_name IN ('public') AND cmd.schema_name NOT IN ('pg_catalog','information_schema') AND cmd.schema_name NOT LIKE 'pg_toast%' AND cmd.schema_name NOT LIKE 'pg_temp%' THEN
      BEGIN
        SELECT c.relname INTO tbl FROM pg_catalog.pg_class c WHERE c.oid = cmd.objid;
        EXECUTE format('alter table if exists %I.%I enable row level security', cmd.schema_name, tbl);
        RAISE LOG 'rls_auto_enable: enabled RLS on %', cmd.object_identity;
      EXCEPTION
        WHEN OTHERS THEN
          RAISE LOG 'rls_auto_enable: failed to enable RLS on %', cmd.object_identity;
      END;
     ELSE
        RAISE LOG 'rls_auto_enable: skip % (either system schema or not in enforced list: %.)', cmd.object_identity, cmd.schema_name;
     END IF;
  END LOOP;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.viewer_ok(p_token text)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select viewer_who(p_token) is not null;
$function$
;

CREATE OR REPLACE FUNCTION public.viewer_paid_months(p_token text)
 RETURNS SETOF paid_months
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select * from paid_months where viewer_ok(p_token);
$function$
;

CREATE OR REPLACE FUNCTION public.viewer_payment_details(p_token text)
 RETURNS SETOF payment_details
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select * from payment_details where viewer_ok(p_token);
$function$
;

CREATE OR REPLACE FUNCTION public.viewer_receipts(p_token text)
 RETURNS TABLE(id uuid, receipt_date date, receipt_time text, place text, meal text, for_who text, amount numeric, iane_amount numeric, note text, paid_at timestamp with time zone, photo_path text)
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select r.id, r.receipt_date, r.receipt_time, r.place, r.meal, r.for_who, r.amount, r.iane_amount, r.note, r.paid_at, r.photo_path
  from receipts r where viewer_who(p_token) is not null
  order by r.receipt_date, r.receipt_time $function$
;

CREATE OR REPLACE FUNCTION public.viewer_requests(p_token text)
 RETURNS SETOF shift_requests
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select * from shift_requests where viewer_ok(p_token) and work_date >= current_date - 30 order by work_date;
$function$
;

CREATE OR REPLACE FUNCTION public.viewer_shifts(p_token text)
 RETURNS SETOF shifts
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select * from shifts where viewer_ok(p_token);
$function$
;

CREATE OR REPLACE FUNCTION public.viewer_who(p_token text)
 RETURNS text
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
  select case
    when exists (select 1 from app_settings where key = 'viewer_token' and value = p_token) then 'Mika'
    when exists (select 1 from app_settings where key = 'annina_token' and value = p_token) then 'Annina'
  end;
$function$
;

grant execute on function public.calendar_feed to anon;

grant execute on function public.calendar_feed to authenticated;

grant execute on function public.calendar_token to anon;

grant execute on function public.calendar_token to authenticated;

grant execute on function public.cancel_request to anon;

grant execute on function public.cancel_request to authenticated;

grant execute on function public.cancel_shift to anon;

grant execute on function public.cancel_shift to authenticated;

grant execute on function public.mark_paid to anon;

grant execute on function public.mark_paid to authenticated;

grant execute on function public.mark_receipts_paid to anon;

grant execute on function public.mark_receipts_paid to authenticated;

grant execute on function public.request_shift to anon;

grant execute on function public.request_shift to authenticated;

grant execute on function public.viewer_ok to anon;

grant execute on function public.viewer_ok to authenticated;

grant execute on function public.viewer_paid_months to anon;

grant execute on function public.viewer_paid_months to authenticated;

grant execute on function public.viewer_payment_details to anon;

grant execute on function public.viewer_payment_details to authenticated;

grant execute on function public.viewer_receipts to anon;

grant execute on function public.viewer_receipts to authenticated;

grant execute on function public.viewer_requests to anon;

grant execute on function public.viewer_requests to authenticated;

grant execute on function public.viewer_shifts to anon;

grant execute on function public.viewer_shifts to authenticated;

grant execute on function public.viewer_who to anon;

grant execute on function public.viewer_who to authenticated;

insert into storage.buckets (id, name, public) values ('receipts', 'receipts', true);

-- ===== Added 20.12.2026: away days (from sql/away_days.sql; replace with a fresh export when convenient) =====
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
