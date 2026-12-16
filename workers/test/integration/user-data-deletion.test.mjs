import test from 'node:test';
import assert from 'node:assert/strict';
import { createApp, request, seedPhrase, applySchema } from './helpers.mjs';

const route = '/api/me';
const method = 'DELETE';

const ownedRows = {
  daily_phrase_logs: "(id, user_id, phrase_id, log_date) VALUES (?1, ?1, ?1, '2026-09-10')",
  digital_postcards: "(id, user_id, phrase_id, phrase) VALUES (?1, ?1, ?1, '문장')",
  practice_records: "(id, user_id, phrase_id, phrase, practiced_on, body) VALUES (?1, ?1, ?1, '문장', '2026-09-10', '기록')",
  nuv_accounts: "(user_id, timezone, salt) VALUES (?1, 'Asia/Seoul', 'test-salt')",
  nuv_transactions: "(id, user_id, amount, reason, reference_id) VALUES (?1, ?1, 1, 'daily_reflection', ?1)",
  user_events: "(user_id, event_type, session_id) VALUES (?1, 'page_visit', ?1)",
  user_challenge_logs: "(id, user_id, challenge_id, log_date) VALUES (?1, ?1, ?1, '2026-09-10')",
  user_challenges: "(id, user_id, practice_title) VALUES (?1, ?1, '제목')",
  practice_feedback: "(user_id, challenge_id, practice_day, mood_change) VALUES (?1, 1, 1, 'same')",
};

async function seedDeletionFixtures(db) {
  for (const schema of ['schema_v260719_stories.sql', 'schema_v260719_stories_category.sql',
    'schema_v260719_stories_emoji.sql', 'schema_v260802_challenges.sql']) {
    await applySchema(db, schema);
  }
  await db.batch([
    db.prepare('CREATE TABLE challenges (id INTEGER PRIMARY KEY)'),
    db.prepare('INSERT INTO challenges VALUES (1)'),
    db.prepare('CREATE TABLE action_flows (anonymous_id TEXT)'),
    db.prepare('DROP TABLE user_sessions'),
    db.prepare('CREATE TABLE user_sessions (anonymous_id TEXT, google_id TEXT)'),
  ]);
  await applySchema(db, 'schema_v250901.sql');
  await applySchema(db, 'schema_v250923_3.sql');
  for (const user of ['owner', 'other']) {
    await seedPhrase(db, { id: user, user, phrase: user });
    await db.batch([
      ...Object.entries(ownedRows).map(([table, values]) => db.prepare(`INSERT INTO ${table} ${values}`).bind(user)),
      db.prepare('INSERT INTO action_flows VALUES (?)').bind(user),
      db.prepare('INSERT INTO user_sessions VALUES (?, ?)').bind(user, 'test-provider'),
      db.prepare(`INSERT INTO stories (id, author_type, author_id, title, content, practice_title)
        VALUES (?1, 'user', ?1, '제목', '삭제할 본문', '실천')`).bind(user),
      db.prepare('INSERT INTO story_tries (id, user_id, story_id) VALUES (?1, ?1, ?)').bind(user, 'owner'),
    ]);
  }
  await db.prepare(`INSERT INTO stories (id, author_type, author_id, title, content, practice_title)
    VALUES ('unreferenced', 'user', 'owner', '제목', '본문', '실천')`).run();
}

test('deletes linked data atomically, preserves other users and returns zero on retry', async t => {
  const app = await createApp(t);
  await seedDeletionFixtures(app.db);
  const { status, body } = await request(app, route, { method, user: 'owner' });
  assert.equal(status, 200);
  for (const table of ['daily_phrases', 'nuv_wallets', 'story_tries', ...Object.keys(ownedRows)]) {
    assert.equal(body.deleted[table], 1, table);
    const { results } = await app.db.prepare(`SELECT user_id FROM ${table}`).all();
    assert.deepEqual(results, [{ user_id: 'other' }], table);
  }
  for (const table of ['action_flows', 'user_sessions']) {
    assert.equal(body.deleted[table], 1, table);
    assert.deepEqual((await app.db.prepare(`SELECT anonymous_id FROM ${table}`).all()).results,
      [{ anonymous_id: 'other' }], table);
  }
  assert.equal(body.deleted.stories, 1);
  assert.equal(body.deleted.stories_anonymized, 1);
  assert.deepEqual((await app.db.prepare('SELECT id, author_id, content FROM stories ORDER BY id').all()).results,
    [{ id: 'other', author_id: 'other', content: '삭제할 본문' }, { id: 'owner', author_id: null, content: '' }]);
  assert.deepEqual((await request(app, '/api/phrases/community', { user: 'other' })).body.items, []);
  await app.db.prepare("UPDATE deleted_user_tombstones SET deleted_at = '2000-01-01 00:00:00' WHERE user_id = 'owner'").run();
  const retry = await request(app, route, { method, user: 'owner' });
  assert.equal(retry.status, 200);
  assert.deepEqual(Object.keys(retry.body.deleted), Object.keys(body.deleted));
  assert.ok(!('deleted_user_tombstones' in retry.body.deleted));
  assert.ok(Object.values(retry.body.deleted).every(count => count === 0));
  assert.equal(await app.db.prepare(`
    SELECT count(*) FROM deleted_user_tombstones
    WHERE user_id = 'owner' AND deleted_at > '2000-01-01 00:00:00'
  `).first('count(*)'), 1);
});

test('rejects a missing or shared anonymous ID and rolls back on DB failure', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { user: 'owner' });
  await app.db.prepare("INSERT INTO user_events (user_id, event_type, session_id) VALUES ('owner', 'page_visit', 'test')").run();
  for (const user of [null, 'anonymous']) {
    assert.equal((await request(app, route, { method, user })).status, 400);
  }
  await app.db.prepare(`
    CREATE TRIGGER fail_delete BEFORE DELETE ON user_events
    BEGIN SELECT RAISE(ABORT, 'test rollback'); END;
  `).run();
  assert.equal((await request(app, route, { method, user: 'owner' })).status, 500);
  assert.equal(await app.db.prepare('SELECT user_id FROM deleted_user_tombstones').first(), null);
  assert.equal((await request(app, '/api/phrases/history', { user: 'owner' })).body.phrases.length, 1);
  const preflight = await app.mf.dispatchFetch('http://localhost/api/me', { method: 'OPTIONS' });
  assert.match(preflight.headers.get('Access-Control-Allow-Methods'), /\bDELETE\b/);
});
