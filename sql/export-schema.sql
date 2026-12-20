-- Read-only: prints the database setup (tables, security rules, functions, grants, storage bucket).
-- Reads structure only, no rows of data. Run in Supabase > SQL Editor, then Export > CSV.
with
cols as (
  select c.oid, c.relname,
    string_agg('  '||quote_ident(a.attname)||' '||format_type(a.atttypid,a.atttypmod)
      ||coalesce(' default '||pg_get_expr(d.adbin,d.adrelid),'')
      ||case when a.attnotnull then ' not null' else '' end, E',\n' order by a.attnum) as body
  from pg_class c join pg_namespace n on n.oid=c.relnamespace
  join pg_attribute a on a.attrelid=c.oid and a.attnum>0 and not a.attisdropped
  left join pg_attrdef d on d.adrelid=c.oid and d.adnum=a.attnum
  where n.nspname='public' and c.relkind='r'
  group by c.oid, c.relname),
cons as (
  select conrelid, string_agg(E',\n  constraint '||quote_ident(conname)||' '||pg_get_constraintdef(oid), '' order by contype desc, conname) as body
  from pg_constraint where connamespace='public'::regnamespace group by conrelid),
parts as (
  select 1 as s, relname as k, 'create table public.'||quote_ident(relname)||E' (\n'||cols.body||coalesce(cons.body,'')||E'\n);' as t
    from cols left join cons on cons.conrelid=cols.oid
  union all
  select 2, c.relname, 'alter table public.'||quote_ident(c.relname)||' enable row level security;'
    from pg_class c where c.relnamespace='public'::regnamespace and c.relkind='r' and c.relrowsecurity
  union all
  select 3, schemaname||tablename||policyname,
    'create policy '||quote_ident(policyname)||' on '||schemaname||'.'||quote_ident(tablename)
    ||' as '||lower(permissive)||' for '||lower(cmd)||' to '||array_to_string(roles,', ')
    ||coalesce(' using ('||qual||')','')||coalesce(' with check ('||with_check||')','')||';'
    from pg_policies where schemaname in ('public','storage')
  union all
  select 4, p.proname, pg_get_functiondef(p.oid)||';'
    from pg_proc p where p.pronamespace='public'::regnamespace and p.prokind='f'
      and not exists (select 1 from pg_depend dp where dp.objid=p.oid and dp.deptype='e')
  union all
  select 5, routine_name||grantee, 'grant execute on function public.'||quote_ident(routine_name)||' to '||grantee||';'
    from information_schema.routine_privileges
    where routine_schema='public' and grantee in ('anon','authenticated')
  union all
  select 6, id, 'insert into storage.buckets (id, name, public) values ('||quote_literal(id)||', '||quote_literal(name)||', '||public||');'
    from storage.buckets)
select string_agg(t, E'\n\n' order by s, k) as setup from parts;
