-- Atomic, owner-only step reordering for paths.
-- Run with: paste into Supabase SQL Editor or `supabase db push`.
-- Also mirrored at the end of supabase/schema.sql (single source of truth).
--
-- Replaces the old two-request swap in useReorderSteps. Positions are dense
-- 0..n-1; FOR UPDATE on the parent path serializes rapid concurrent moves.
-- SECURITY INVOKER keeps RLS active on paths / path_steps, so only the owner
-- can lock the path, read its steps, or update their positions.

create or replace function public.reorder_path_steps(
  p_path_id uuid,
  p_ordered_ids uuid[]
) returns setof public.path_steps
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_current uuid[];
begin
  -- Only the path owner can lock this row; FOR UPDATE serializes rapid moves.
  perform 1 from public.paths
    where id = p_path_id and user_id = auth.uid()
    for update;
  if not found then
    raise exception 'Path not found';
  end if;

  if p_ordered_ids is null or coalesce(array_length(p_ordered_ids, 1), 0) = 0 then
    raise exception 'Step order is empty';
  end if;

  select coalesce(array_agg(id order by position, created_at, id), '{}'::uuid[])
    into v_current
    from public.path_steps
    where path_id = p_path_id;

  if coalesce(array_length(p_ordered_ids, 1), 0) <> coalesce(array_length(v_current, 1), 0)
     or (select count(distinct x) from unnest(p_ordered_ids) x)
         <> coalesce(array_length(p_ordered_ids, 1), 0)
     or (select array_agg(x order by x) from unnest(p_ordered_ids) x)
         is distinct from (select array_agg(x order by x) from unnest(v_current) x)
  then
    raise exception 'Step order must list each step in this path exactly once';
  end if;

  with next_positions as (
    select id, (ord - 1)::integer as position
    from unnest(p_ordered_ids) with ordinality as t(id, ord)
  )
  update public.path_steps s
    set position = n.position
    from next_positions n
    where s.id = n.id and s.path_id = p_path_id;

  -- Keep "most recently updated active path" aligned with recent work.
  update public.paths set updated_at = now() where id = p_path_id;

  return query
    select * from public.path_steps
    where path_id = p_path_id
    order by position, created_at, id;
end;
$$;

-- Postgres grants EXECUTE to PUBLIC by default: remove it before granting to
-- authenticated users only.
revoke all on function public.reorder_path_steps(uuid, uuid[]) from public, anon;
grant execute on function public.reorder_path_steps(uuid, uuid[]) to authenticated;
