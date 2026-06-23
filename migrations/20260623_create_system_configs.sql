create table if not exists public.system_configs (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz default timezone('utc', now())
);

alter table public.system_configs enable row level security;

grant select, insert, update, delete on public.system_configs to anon;
grant select, insert, update, delete on public.system_configs to authenticated;

drop policy if exists allow_anon_read_configs on public.system_configs;
create policy "allow_anon_read_configs"
on public.system_configs
for select
to anon
using (true);

drop policy if exists allow_all_write_configs on public.system_configs;
create policy "allow_all_write_configs"
on public.system_configs
for all
to anon
using (true)
with check (true);
