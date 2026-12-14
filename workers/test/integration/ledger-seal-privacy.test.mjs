import test from 'node:test';
import assert from 'node:assert/strict';
import { inspect } from 'node:util';
import worker from '../../src/index.js';
import { createApp } from './helpers.mjs';

test('scheduled seal failures include only masked IDs in Discord and error logs', async t => {
  const { db } = await createApp(t);
  const userId = 'user_1700000000000_abc123xyz';
  await db.prepare(`
    INSERT INTO nuv_transactions (id, user_id, amount, reason, reference_id, created_at)
    VALUES ('nuv-test', ?, 1, 'daily_reflection', '2026-12-14', '2026-12-14 00:00:00')
  `).bind(userId).run();

  const bodies = [];
  const errors = [];
  const webhook = 'https://discord.example.invalid/webhook';
  t.mock.method(globalThis, 'fetch', async (_url, options) => {
    bodies.push(options.body);
    return new Response(null, { status: 503, statusText: `Unavailable for ${userId}` });
  });
  t.mock.method(console, 'error', (...args) => errors.push(args));

  await worker.scheduled({ scheduledTime: Date.parse('2026-12-14T15:30:00Z') }, { DB: db, DISCORD_WEBHOOK_URL: webhook });

  assert.equal(bodies.length, 1);
  assert.equal(errors.length, 2);
  for (const output of [bodies[0], inspect(errors[0])]) {
    assert.ok(!output.includes(userId), 'seal failure exposed a raw user ID');
    assert.match(output, /\buid_[0-9a-f]{8}\b/);
  }
  assert.ok(!inspect(errors[1]).includes(userId), 'Discord failure exposed a raw user ID');
  assert.match(inspect(errors[1]), /uid_redacted/);
});
