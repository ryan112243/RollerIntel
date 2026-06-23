create extension if not exists "pgcrypto";

create table if not exists public.power_reports (
  id uuid primary key default gen_random_uuid(),
  league text not null,
  personal_power numeric not null check (personal_power > 0),
  network_power numeric not null check (network_power > 0),
  estimated_daily_total numeric not null default 0,
  locale text not null check (locale in ('zh-TW', 'en', 'es', 'pt')),
  created_at timestamptz not null default timezone('utc', now())
);

create index if not exists power_reports_league_idx
  on public.power_reports (league);

create index if not exists power_reports_created_at_idx
  on public.power_reports (created_at desc);

alter table public.power_reports enable row level security;

grant select, insert on public.power_reports to anon;
grant select, insert on public.power_reports to authenticated;

create policy "anon_can_insert_power_reports"
on public.power_reports
for insert
to anon
with check (
  personal_power > 0
  and network_power > 0
  and locale in ('zh-TW', 'en', 'es', 'pt')
);

create policy "auth_can_insert_power_reports"
on public.power_reports
for insert
to authenticated
with check (
  personal_power > 0
  and network_power > 0
  and locale in ('zh-TW', 'en', 'es', 'pt')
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
