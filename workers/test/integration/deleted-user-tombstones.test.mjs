import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../src/index.js';
import { applySchema, createApp, request, seedPhrase } from './helpers.mjs';

const owner = 'deleted-owner';
const phraseId = 'deleted-phrase';
const deletedAccount = { status: 409, body: { error: '삭제된 계정이에요. 앱을 새로 시작해 주세요.' } };
const userTables = [
  'daily_phrases', 'daily_phrase_logs', 'digital_postcards', 'practice_records',
  'nuv_transactions', 'nuv_wallets', 'nuv_accounts', 'user_events',
];

function deleteOwner(app) {
  return request(app, '/api/me', { method: 'DELETE', user: owner });
}

async function assertNoUserRows(db) {
  for (const table of userTables) {
    const row = await db.prepare(`SELECT 1 FROM ${table} WHERE user_id = ?`).bind(owner).first();
    assert.equal(row, null, table);
  }
}

test('deleted users cannot recreate data through the active write routes', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { id: phraseId, user: owner });
  assert.equal((await deleteOwner(app)).status, 200);

  assert.deepEqual(await request(app, '/api/phrases', { user: owner, body: { phrase: '새 문장' } }), deletedAccount);
  assert.equal((await request(app, `/api/phrases/${phraseId}/log`, { user: owner, body: {} })).status, 404);
  assert.equal((await request(app, '/api/nuv/postcards', { user: owner, body: { phrase_id: phraseId } })).status, 404);
  assert.deepEqual(await request(app, '/api/analytics/event', {
    user: owner, body: { event_type: 'page_visit' },
  }), { status: 200, body: { success: true } });

  const other = { user: 'other' };
  const created = await request(app, '/api/phrases', { ...other, body: { phrase: '다른 사용자 문장' } });
  assert.equal(created.status, 200);
  assert.equal((await request(app, `/api/phrases/${created.body.id}/log`, { ...other, body: {} })).status, 200);
  assert.equal((await request(app, '/api/nuv/postcards', {
    ...other, body: { phrase_id: created.body.id },
  })).status, 201);
  await assertNoUserRows(app.db);
});

test('a postcard already past its reads is blocked when its insert runs after deletion', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { id: phraseId, user: owner });
  const db = {
    prepare(sql) {
      const statement = app.db.prepare(sql);
      if (!/^\s*INSERT INTO digital_postcards\b/.test(sql)) return statement;
      return {
        bind: (...values) => ({
          async first() {
            assert.equal((await deleteOwner(app)).status, 200);
            return statement.bind(...values).first();
          },
        }),
      };
    },
  };
  const response = await worker.fetch(new Request('http://localhost/api/nuv/postcards', {
    method: 'POST',
    headers: { 'X-User-ID': owner, 'X-Client-Timezone': 'Asia/Seoul', 'X-Client-Time': '2026-12-14T00:00:00Z' },
    body: JSON.stringify({ phrase_id: phraseId }),
  }), { DB: db });
  assert.deepEqual({ status: response.status, body: await response.json() }, deletedAccount);
  await assertNoUserRows(app.db);
});

test('the migration is repeatable and all eight tables reject direct inserts for a deleted user', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { user: 'other' });
  await applySchema(app.db, 'schema_v261214_deleted_user_tombstones.sql');
  assert.equal(await app.db.prepare("SELECT user_id FROM daily_phrases WHERE id = 'original'").first('user_id'), 'other');
  assert.equal((await deleteOwner(app)).status, 200);

  const inserts = {
    daily_phrases: "(id, user_id, phrase) VALUES ('late', ?, '문장')",
    daily_phrase_logs: "(id, user_id, phrase_id, log_date) VALUES ('late', ?, 'original', '2026-12-14')",
    digital_postcards: "(id, user_id, phrase_id, phrase) VALUES ('late', ?, 'original', '문장')",
    practice_records: "(id, user_id, phrase_id, phrase, practiced_on, body) VALUES ('late', ?, 'original', '문장', '2026-12-14', '기록')",
    nuv_transactions: "(id, user_id, amount, reason, reference_id) VALUES ('late', ?, 1, 'daily_reflection', '2026-12-14')",
    nuv_wallets: '(user_id) VALUES (?)',
    nuv_accounts: "(user_id, timezone, salt) VALUES (?, 'Asia/Seoul', 'fixture-salt')",
    user_events: "(user_id, event_type) VALUES (?, 'page_visit')",
  };
  for (const table of userTables) {
    await assert.rejects(app.db.prepare(`INSERT OR IGNORE INTO ${table} ${inserts[table]}`).bind(owner).run(),
      /user_deleted/, table);
  }
  await assertNoUserRows(app.db);
});

test('analytics drops deleted users quietly', async t => {
  const app = await createApp(t);
  assert.equal((await deleteOwner(app)).status, 200);
  const errorLog = t.mock.method(console, 'error', () => {});

  const response = await worker.fetch(new Request('http://localhost/api/analytics/event', {
    method: 'POST',
    headers: { 'X-User-ID': owner },
    body: JSON.stringify({ event_type: 'page_visit' }),
  }), { DB: app.db });

  assert.equal(response.status, 200);
  assert.equal(errorLog.mock.callCount(), 0);
  await assertNoUserRows(app.db);
});

test('the cleanup slot releases only tombstones strictly older than 48 hours', async t => {
  const app = await createApp(t);
  assert.equal((await deleteOwner(app)).status, 200);
  await app.db.prepare('UPDATE deleted_user_tombstones SET deleted_at = ? WHERE user_id = ?')
    .bind('2026-12-12 09:29:59', owner).run();
  await app.db.prepare('INSERT INTO deleted_user_tombstones (user_id, deleted_at) VALUES (?, ?), (?, ?)')
    .bind('boundary', '2026-12-12 09:30:00', 'recent', '2026-12-12 09:30:01').run();

  await worker.scheduled({ scheduledTime: Date.parse('2026-12-14T09:30:00Z') }, { DB: app.db });

  const { results } = await app.db.prepare('SELECT user_id FROM deleted_user_tombstones ORDER BY user_id').all();
  assert.deepEqual(results, [{ user_id: 'boundary' }, { user_id: 'recent' }]);
  assert.equal((await request(app, '/api/phrases', { user: owner, body: { phrase: '다시 시작' } })).status, 200);
});
