create or replace function public.get_public_impact_stats()
returns jsonb
language sql
stable
security definer
set search_path = public, pg_temp
as $$
  select jsonb_build_object(
    'students', (select count(*)::integer from public.profiles where role = 'student'),
    'courses', (select count(*)::integer from public.courses where is_published = true),
    'access', (select count(*)::integer from public.course_entitlements where status = 'active')
  );
$$;

revoke all on function public.get_public_impact_stats() from public;
grant execute on function public.get_public_impact_stats() to anon, authenticated;
