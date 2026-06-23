alter table public.power_reports
  add column if not exists user_power_hs numeric,
  add column if not exists user_power_unit text,
  add column if not exists network_powers jsonb,
  add column if not exists coin_prices_usd jsonb,
  add column if not exists block_times_seconds jsonb,
  add column if not exists estimated_daily_usd numeric;

create index if not exists power_reports_league_created_at_idx
  on public.power_reports (league, created_at desc);
