-- Verification for public.reorder_path_steps (run in Supabase SQL Editor after
-- applying 20261225_reorder_path_steps.sql). Replace the two UUID placeholders
-- in sections 2 and 3 with a real path owned by user A, a step id in that path,
-- and an auth.users.id for user B. Run each section separately: sections 2 and
-- 3 intentionally raise an error.

-- 1. Privileges: PUBLIC and anon must not have EXECUTE; authenticated must.
select
  bool_or(acl.grantee = 0 and acl.privilege_type = 'EXECUTE') as public_can_execute,
  bool_or(acl.grantee = 'anon'::regrole and acl.privilege_type = 'EXECUTE') as anon_can_execute,
  bool_or(acl.grantee = 'authenticated'::regrole and acl.privilege_type = 'EXECUTE') as authenticated_can_execute
from pg_proc as p
join pg_namespace as n on n.oid = p.pronamespace
cross join lateral aclexplode(
  coalesce(p.proacl, acldefault('f', p.proowner))
) as acl
where p.oid = 'public.reorder_path_steps(uuid, uuid[])'::regprocedure
  and n.nspname = 'public';
-- Expected: false, false, true

-- 2. An explicit anon call must fail with insufficient_privilege.
--    SET LOCAL requires an explicit transaction block in the SQL Editor.
begin;
set local role anon;
select * from public.reorder_path_steps(
  '<PATH_A_UUID>'::uuid,
  array['<STEP_A_UUID>'::uuid]
);
rollback;
-- Expected error: permission denied for function reorder_path_steps

-- 3. Another authenticated user must not be able to run it on user A's path.
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub": "<USER_B_UUID>"}';
select * from public.reorder_path_steps(
  '<PATH_A_UUID>'::uuid,
  array['<STEP_A_UUID>'::uuid]
);
rollback;
-- Expected error: Path not found

-- 4. As user A (set request.jwt.claims to their sub in a begin/rollback block),
--    the call returns the reordered rows with dense positions 0..n-1.
