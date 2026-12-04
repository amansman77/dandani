import test from 'node:test';
import assert from 'node:assert/strict';
import worker from '../../src/index.js';
import { createApp } from './helpers.mjs';

const cleanupTime = Date.parse('2026-12-04T09:30:00Z');

function runScheduled(db, scheduledTime = cleanupTime) {
  return worker.scheduled({ scheduledTime }, { DB: db });
}

async function remainingEvents(db) {
  const { results } = await db.prepare('SELECT user_id FROM user_events ORDER BY id').all();
  return results.map(row => row.user_id);
}

test('only the daily cleanup slot deletes events strictly older than 365 days', async t => {
  const { db } = await createApp(t);
  await db.prepare(`
    INSERT INTO user_events (user_id, event_type, created_at) VALUES
      ('expired', 'phrase_start', '2025-12-04 09:29:59'),
      ('boundary', 'phrase_start', '2025-12-04 09:30:00'),
      ('recent', 'phrase_start', '2025-12-04 09:30:01')
  `).run();

  await runScheduled(db, Date.parse('2026-12-04T15:00:00Z'));
  assert.deepEqual(await remainingEvents(db), ['expired', 'boundary', 'recent']);

  await runScheduled(db);
  await runScheduled(db);
  assert.deepEqual(await remainingEvents(db), ['boundary', 'recent']);
});

test('one cleanup run deletes at most 5,000 of the oldest expired events', async t => {
  const { db } = await createApp(t);
  await db.prepare(`
    INSERT INTO user_events (user_id, event_type, created_at)
    VALUES ('newer-expired', 'phrase_start', '2025-12-03 00:00:00')
  `).run();
  await db.prepare(`
    WITH RECURSIVE rows(n) AS (
      VALUES (1) UNION ALL SELECT n + 1 FROM rows WHERE n < 5000
    )
    INSERT INTO user_events (user_id, event_type, created_at)
    SELECT 'older-expired', 'phrase_start', '2025-12-01 00:00:00' FROM rows
  `).run();

  await runScheduled(db);
  assert.deepEqual(await remainingEvents(db), ['newer-expired']);

  await runScheduled(db, Date.parse('2026-12-05T09:30:00Z'));
  assert.deepEqual(await remainingEvents(db), []);
});

test('old page_visit rows keep their date for reflection days but lose analytics details', async t => {
  const { db } = await createApp(t);
  await db.prepare(`
    INSERT INTO user_events (user_id, event_type, event_data, session_id, user_agent, created_at) VALUES
      ('old-visit', 'page_visit', '{"utm_source":"x"}', 's1', 'ios', '2025-11-01 00:00:00'),
      ('new-visit', 'page_visit', '{"utm_source":"y"}', 's2', 'ios', '2026-11-01 00:00:00')
  `).run();

  await runScheduled(db);

  const { results } = await db.prepare(
    'SELECT user_id, event_data, session_id, user_agent, created_at FROM user_events ORDER BY id',
  ).all();
  assert.deepEqual(results, [
    { user_id: 'old-visit', event_data: '{}', session_id: null, user_agent: null, created_at: '2025-11-01 00:00:00' },
    { user_id: 'new-visit', event_data: '{"utm_source":"y"}', session_id: 's2', user_agent: 'ios', created_at: '2026-11-01 00:00:00' },
  ]);
});
