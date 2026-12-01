import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('../supabase/migrations/', import.meta.url);
const sql = readdirSync(dir)
  .sort()
  .map((f) => readFileSync(new URL(f, dir), 'utf8'))
  .join('\n');

test('every public table has row-level security enabled', () => {
  const tables = [...sql.matchAll(/create table public\.(\w+)/gi)].map((m) => m[1]);
  assert.ok(tables.length > 0);
  for (const t of tables) {
    assert.match(sql, new RegExp(`alter table public\\.${t} enable row level security`, 'i'), `RLS missing on ${t}`);
  }
});

test('the service role key is never used in client code', () => {
  const client = readFileSync(new URL('../lib/supabase/client.js', import.meta.url), 'utf8');
  assert.ok(!/SERVICE_ROLE/.test(client));
});
