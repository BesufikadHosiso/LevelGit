import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'

const migration = readFileSync(
  new URL('../../../supabase/migrations/20261225_reorder_path_steps.sql', import.meta.url),
  'utf8',
)
const schema = readFileSync(
  new URL('../../../supabase/schema.sql', import.meta.url),
  'utf8',
)

test('reorder_path_steps migration and schema stay in sync', () => {
  for (const sql of [migration, schema]) {
    assert.match(sql, /function public\.reorder_path_steps\(/)
    assert.match(sql, /security invoker/)
    assert.match(sql, /user_id = auth\.uid\(\)/)
    assert.match(sql, /for update/)
    assert.match(
      sql,
      /revoke all on function public\.reorder_path_steps\(uuid, uuid\[\]\) from public, anon;/,
    )
    assert.match(
      sql,
      /grant execute on function public\.reorder_path_steps\(uuid, uuid\[\]\) to authenticated;/,
    )
  }
})

test('revoke appears before grant', () => {
  const revoke = migration.indexOf('revoke all on function public.reorder_path_steps')
  const grant = migration.indexOf('grant execute on function public.reorder_path_steps')
  assert.ok(revoke > -1 && grant > revoke)
})
