-- Username availability check that does not expose private profile data.
-- Apply this migration manually to the Supabase project after reviewing it.

create or replace function public.is_username_available(
  p_username text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $function$
  select case
    when (select auth.uid()) is null then false
    when p_username is null
      or p_username !~ '^[a-z0-9_]{3,24}$'
      then false
    else not exists (
      select 1
      from public.profiles as p
      where lower(p.username) = p_username
        and p.id <> (select auth.uid())
    )
  end;
$function$;

-- Functions are executable by PUBLIC by default. Restrict execution explicitly.
revoke all on function public.is_username_available(text) from public;
revoke all on function public.is_username_available(text) from anon;
grant execute on function public.is_username_available(text) to authenticated;
