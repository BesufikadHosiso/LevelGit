-- Verification for public.reorder_path_steps (run in Supabase SQL Editor after
-- applying 20261225_reorder_path_steps.sql). Replace the two UUID placeholders
-- with a real path owned by user A and a real step id in that path.

-- 1. Anonymous role and PUBLIC must not have EXECUTE.
select
  has_function_privilege('anon', 'public.reorder_path_steps(uuid, uuid[])', 'EXECUTE') as anon_can_execute,
  has_function_privilege('public', 'public.reorder_path_steps(uuid, uuid[])', 'EXECUTE') as public_can_execute,
  has_function_privilege('authenticated', 'public.reorder_path_steps(uuid, uuid[])', 'EXECUTE') as authenticated_can_execute;
-- Expected: false, false, true

-- 2. An explicit anon call must fail with insufficient_privilege.
set local role anon;
select * from public.reorder_path_steps(
  '00000000-0000-0000-0000-000000000001'::uuid,
  array['00000000-0000-0000-0000-000000000002'::uuid]
);
-- Expected error: permission denied for function reorder_path_steps

-- 3. Another authenticated user must not be able to run it on user A's path.
--    Replace <USER_B_UUID> with an auth.users.id that does not own the path.
reset role;
set local role authenticated;
set local request.jwt.claims = '{"sub": "<USER_B_UUID>"}';
select * from public.reorder_path_steps(
  '00000000-0000-0000-0000-000000000001'::uuid,
  array['00000000-0000-0000-0000-000000000002'::uuid]
);
-- Expected error: Path not found

-- 4. As user A (set request.jwt.claims to their sub), the call returns the
--    reordered rows with dense positions 0..n-1.
reset role;
