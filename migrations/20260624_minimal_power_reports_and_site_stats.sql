create extension if not exists "pgcrypto";

alter table public.power_reports
  add column if not exists power_unit text;

update public.power_reports
set power_unit = coalesce(power_unit, user_power_unit, 'Th/s')
where power_unit is null;

alter table public.power_reports
  alter column network_power drop not null,
  alter column estimated_daily_total drop not null,
  alter column locale drop not null,
  alter column power_unit set not null;

alter table public.power_reports
  drop constraint if exists power_reports_locale_check;

alter table public.power_reports
  add constraint power_reports_power_unit_check
  check (power_unit in ('Gh/s', 'Th/s', 'Ph/s', 'Eh/s', 'Zh/s'));

drop policy if exists "anon_can_insert_power_reports" on public.power_reports;
drop policy if exists "auth_can_insert_power_reports" on public.power_reports;
drop policy if exists "anon_can_read_power_reports" on public.power_reports;
drop policy if exists "auth_can_read_power_reports" on public.power_reports;

create policy "anon_can_insert_power_reports"
on public.power_reports
for insert
to anon
with check (
  personal_power > 0
  and league <> ''
  and power_unit in ('Gh/s', 'Th/s', 'Ph/s', 'Eh/s', 'Zh/s')
);

create policy "auth_can_insert_power_reports"
on public.power_reports
for insert
to authenticated
with check (
  personal_power > 0
  and league <> ''
  and power_unit in ('Gh/s', 'Th/s', 'Ph/s', 'Eh/s', 'Zh/s')
);

create policy "anon_can_read_power_reports"
on public.power_reports
for select
to anon
using (true);

create policy "auth_can_read_power_reports"
on public.power_reports
for select
to authenticated
using (true);

create table if not exists public.site_stats (
  id text primary key,
  visits_count bigint not null default 0
);

insert into public.site_stats (id, visits_count)
values ('global', 0)
on conflict (id) do nothing;

alter table public.site_stats enable row level security;

grant select on public.site_stats to anon;
grant select on public.site_stats to authenticated;

drop policy if exists "site_stats_read_anon" on public.site_stats;
drop policy if exists "site_stats_read_auth" on public.site_stats;

create policy "site_stats_read_anon"
on public.site_stats
for select
to anon
using (true);

create policy "site_stats_read_auth"
on public.site_stats
for select
to authenticated
using (true);

create or replace function public.increment_visits()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.site_stats
  set visits_count = visits_count + 1
  where id = 'global';
end;
$$;

grant execute on function public.increment_visits() to anon;
grant execute on function public.increment_visits() to authenticated;

insert into public.system_configs (key, value)
values ('announcement_en', to_jsonb('Welcome to RollerIntel.'::text))
on conflict (key) do nothing;

insert into public.system_configs (key, value)
values ('tip_enabled', 'true'::jsonb)
on conflict (key) do nothing;
