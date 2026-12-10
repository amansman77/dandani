import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { COMMUNITY_POOL_PHRASES } from '../../src/community-pool.js';

const read = (name) => readFileSync(new URL(`../../../frontend/src/utils/${name}`, import.meta.url), 'utf8');
const literal = (text) => JSON.parse(`"${text.replace(/\\'/g, "'").replace(/"/g, '\\"')}"`);

test('server pool equals the phrases the app ships (recommended + examples)', () => {
  const recommended = [...read('phrasePool.js').matchAll(/phrase:\s*'((?:[^'\\]|\\.)*)'/g)].map(m => literal(m[1]));
  const examples = [...read('phraseExamples.js').matchAll(/^\s*'((?:[^'\\]|\\.)*)',/gm)].map(m => literal(m[1]));
  assert.ok(recommended.length > 0 && examples.length > 0);
  assert.deepEqual([...COMMUNITY_POOL_PHRASES].sort(), [...recommended, ...examples].sort());
});

test('pool phrases are unique, trimmed, and few enough to bind in one D1 query', () => {
  assert.equal(new Set(COMMUNITY_POOL_PHRASES).size, COMMUNITY_POOL_PHRASES.length);
  for (const phrase of COMMUNITY_POOL_PHRASES) assert.equal(phrase, phrase.trim());
  assert.ok(COMMUNITY_POOL_PHRASES.length < 90);
});
