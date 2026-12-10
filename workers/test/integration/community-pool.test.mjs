import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createApp, request, seedPhrase } from './helpers.mjs';
import { COMMUNITY_POOL_PHRASES } from '../../src/community-pool.js';

const POOL_A = COMMUNITY_POOL_PHRASES[0];
const POOL_B = COMMUNITY_POOL_PHRASES[COMMUNITY_POOL_PHRASES.length - 1];

async function community(app, user = 'viewer') {
  const { status, body } = await request(app, '/api/phrases/community', { user });
  assert.equal(status, 200);
  return body.items;
}

test('community feed carries only pool phrases, never a phrase a user wrote', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { id: 'p1', user: 'u1', phrase: POOL_A });
  await seedPhrase(app.db, { id: 'p2', user: 'u2', phrase: '내가 직접 쓴 문장' });
  await seedPhrase(app.db, { id: 'p3', user: 'u3', phrase: POOL_B });
  const items = await community(app);
  assert.deepEqual(items.map(item => item.phrase).sort(), [POOL_A, POOL_B].sort());
  for (const item of items) {
    assert.deepEqual(Object.keys(item).sort(), ['logged_days', 'nickname', 'phrase']);
    assert.ok(COMMUNITY_POOL_PHRASES.includes(item.phrase));
  }
});

test('an edited or near-identical pool phrase counts as written and is left out', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { id: 'p1', user: 'u1', phrase: `${POOL_A} 정말로` });
  await seedPhrase(app.db, { id: 'p2', user: 'u2', phrase: POOL_A.slice(0, -1) });
  assert.deepEqual(await community(app), []);
});

test('retired pool phrases and the viewer own phrase are not shown', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { id: 'p1', user: 'viewer', phrase: POOL_A });
  await seedPhrase(app.db, { id: 'p2', user: 'u2', phrase: POOL_A });
  await app.db.prepare("UPDATE daily_phrases SET status = 'retired' WHERE id = 'p2'").run();
  assert.deepEqual(await community(app), []);
});

test('with no pool phrases in use the feed is an empty list, not an error', async t => {
  const app = await createApp(t);
  await seedPhrase(app.db, { id: 'p1', user: 'u1', phrase: '직접 쓴 문장 하나' });
  const { status, body } = await request(app, '/api/phrases/community', { user: 'viewer' });
  assert.equal(status, 200);
  assert.deepEqual(body, { items: [] });
});

test('user-written phrases do not crowd pool phrases out of the 20-item window', async t => {
  const app = await createApp(t);
  for (let i = 0; i < 25; i += 1) {
    await app.db.prepare(`INSERT INTO daily_phrases (id, user_id, phrase, started_at)
      VALUES (?, ?, ?, '2026-09-05 00:00:00')`).bind(`w${i}`, `writer${i}`, `직접 쓴 문장 ${i}`).run();
  }
  await seedPhrase(app.db, { id: 'old', user: 'u1', phrase: POOL_A });
  assert.deepEqual((await community(app)).map(item => item.phrase), [POOL_A]);
});
