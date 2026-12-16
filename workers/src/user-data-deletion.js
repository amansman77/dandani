import { getRequiredUserId } from './core.js';
import { HttpError } from './http-errors.js';

// Current D1 data, including visit events and older app versions' practice records.
const USER_TABLES = [
  'daily_phrase_logs', 'digital_postcards', 'practice_records', 'daily_phrases',
  'nuv_transactions', 'nuv_wallets', 'nuv_accounts', 'user_events',
];

// ADR-0005 / ADR-0007 tables. Older and fresh databases can differ. user_sessions
// was dropped and later recreated by V2 with anonymous_id; support either shape.
const LEGACY_OWNERS = {
  story_tries: ['user_id'],
  stories: ['author_id'],
  user_challenge_logs: ['user_id'],
  user_challenges: ['user_id'],
  practice_feedback: ['user_id'],
  user_daily_activity: ['user_id'],
  user_sessions: ['anonymous_id', 'user_id'],
  action_flows: ['anonymous_id'],
  action_patterns: ['anonymous_id'],
  identity_dandanis: ['anonymous_id'],
  user_profiles: ['anonymous_id'],
};

// nuv_anchors and retention_metrics contain aggregate roots/counts; challenges
// and practices are shared content. None has a per-user row to delete.
export async function deleteUserData(env, request) {
  const userId = getRequiredUserId(request);
  if (userId === 'anonymous') throw new HttpError(400, '개별 사용자 ID가 필요해요.');

  const db = env.DB;
  const entries = USER_TABLES.map(table => [table, db.prepare(`DELETE FROM ${table} WHERE user_id = ?`).bind(userId)]);
  const { results: tables } = await db.prepare("SELECT name FROM sqlite_schema WHERE type = 'table'").all();

  for (const [table, owners] of Object.entries(LEGACY_OWNERS)) {
    if (!tables.some(row => row.name === table)) continue;
    if (table === 'stories') {
      entries.push(...deleteAuthoredStories(db, userId));
      continue;
    }
    const presentOwners = table === 'user_sessions' ? await sessionOwners(db, owners) : owners;
    const condition = presentOwners.map(column => `${column} = ?`).join(' OR ');
    entries.push([table, db.prepare(`DELETE FROM ${table} WHERE ${condition}`).bind(...presentOwners.map(() => userId))]);
  }

  const [, ...results] = await db.batch([
    db.prepare('INSERT OR REPLACE INTO deleted_user_tombstones (user_id) VALUES (?)').bind(userId),
    ...entries.map(([, statement]) => statement),
  ]);
  const deleted = { stories_anonymized: 0, ...Object.fromEntries([...USER_TABLES, ...Object.keys(LEGACY_OWNERS)].map(table => [table, 0])) };
  entries.forEach(([table], index) => { deleted[table] = results[index].meta.changes; });
  return { deleted };
}

async function sessionOwners(db, owners) {
  const { results } = await db.prepare('PRAGMA table_info(user_sessions)').all();
  const present = owners.filter(column => results.some(row => row.name === column));
  if (!present.length) throw new Error('Unknown legacy user_sessions ownership column');
  return present;
}

function deleteAuthoredStories(db, userId) {
  // Keep other users' story_tries and their FK. Scrub the parent in place only
  // when another user's record references it. The retained row has no author or content.
  return [
    ['stories_anonymized', db.prepare(`
      UPDATE stories SET author_id = NULL, title = '', content = '', practice_title = '',
        practice_description = NULL, category = NULL, emoji = NULL, created_at = NULL, status = 'hidden'
      WHERE author_id = ? AND EXISTS (SELECT 1 FROM story_tries WHERE story_id = stories.id)
    `).bind(userId)],
    ['stories', db.prepare('DELETE FROM stories WHERE author_id = ?').bind(userId)],
  ];
}
