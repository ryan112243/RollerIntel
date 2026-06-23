create extension if not exists pg_cron with schema extensions;

alter table public.power_reports
  drop constraint if exists power_reports_locale_check;

alter table public.power_reports
  add constraint power_reports_locale_check
  check (locale in ('zh-TW', 'en', 'es', 'pt', 'fr', 'de', 'ja', 'ko'));

drop policy if exists "anon_can_insert_power_reports" on public.power_reports;
drop policy if exists "auth_can_insert_power_reports" on public.power_reports;

create policy "anon_can_insert_power_reports"
on public.power_reports
for insert
to anon
with check (
  personal_power > 0
  and network_power > 0
  and locale in ('zh-TW', 'en', 'es', 'pt', 'fr', 'de', 'ja', 'ko')
);

create policy "auth_can_insert_power_reports"
on public.power_reports
for insert
to authenticated
with check (
  personal_power > 0
  and network_power > 0
  and locale in ('zh-TW', 'en', 'es', 'pt', 'fr', 'de', 'ja', 'ko')
);

do $$
begin
  if not exists (select 1 from cron.job where jobname = 'cleanup_power_reports_14d') then
    perform cron.schedule(
      'cleanup_power_reports_14d',
      '0 * * * *',
      $$delete from public.power_reports where created_at < now() - interval '14 days';$$
    );
  end if;
end $$;

