create table if not exists public.site_stats (
  id text primary key,
  visits_count bigint not null default 0
);

insert into public.site_stats (id, visits_count)
values ('global', 0)
on conflict (id) do nothing;

create or replace function public.increment_visits()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.site_stats (id, visits_count)
  values ('global', 1)
  on conflict (id) do update
    set visits_count = public.site_stats.visits_count + 1;
end;
$$;

create or replace function public.reset_visits()
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.site_stats (id, visits_count)
  values ('global', 0)
  on conflict (id) do update
    set visits_count = 0;
end;
$$;

grant execute on function public.increment_visits() to anon;
grant execute on function public.increment_visits() to authenticated;
grant execute on function public.reset_visits() to anon;
grant execute on function public.reset_visits() to authenticated;
