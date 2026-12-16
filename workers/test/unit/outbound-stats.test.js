import test from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { handleAdminGet } from '../../src/admin-router.js';
import { getDailyReportData } from '../../src/analytics-service.js';
import { formatDiscordMessage } from '../../src/discord-service.js';
import { generateDailyInsight } from '../../src/insight-service.js';

const FREE_TEXT = 'https://evil.example/?email=a@b.c 이름 홍길동';
const FREE_SOURCE = 'unregistered-source';

function seedCohort(database, { visitors, started = 0, source, campaign, day }) {
  const insert = database.prepare('INSERT INTO user_events VALUES (?, ?, ?, ?)');
  for (let index = 0; index < visitors; index += 1) {
    const user = `${source}/${campaign}/${index}`;
    insert.run(user, 'page_visit', JSON.stringify({ utm_source: source, utm_campaign: campaign }), day);
    if (index < started) {
      insert.run(user, 'phrase_start', '{}', day);
      insert.run(user, 'phrase_day_logged', '{}', day);
    }
  }
}

function setup(t) {
  t.mock.timers.enable({ apis: ['Date'], now: new Date('2026-09-10T12:00:00Z') });
  const database = new DatabaseSync(':memory:');
  t.after(() => database.close());
  database.exec('CREATE TABLE user_events (user_id TEXT, event_type TEXT, event_data TEXT, created_at TEXT)');
  seedCohort(database, { visitors: 3, started: 3, source: FREE_SOURCE, campaign: FREE_TEXT, day: '2026-09-09' });
  seedCohort(database, { visitors: 4, source: 'another-source', campaign: 'another-campaign', day: '2026-09-09' });
  seedCohort(database, { visitors: 5, started: 5, source: 'instagram', campaign: 'launch_0908', day: '2026-09-08' });
  seedCohort(database, { visitors: 1, source: 'copy', campaign: 'phrase_share', day: '2026-09-07' });
  seedCohort(database, { visitors: 2, source: 'blog', campaign: 'personal_share', day: '2026-09-07' });
  return { DB: {
    prepare(sql) {
      const statement = database.prepare(sql);
      return { bind: (...params) => ({
        all: async () => ({ results: statement.all(...params) }),
        first: async () => statement.get(...params),
      }) };
    },
  } };
}

function assertCampaigns(text) {
  assert.ok(!text.includes(FREE_TEXT));
  assert.ok(!text.includes(FREE_SOURCE));
  assert.match(text, /기타\/기타: 방문 7명 → 작성 5명 미만\s*\(-\) → 지속 5명 미만\s*\(-\)/);
  assert.match(text, /instagram\/launch_0908: 방문 5명 → 작성 5명\s*\(100%\)/);
  assert.match(text, /기타 \(소규모\): 방문 5명 미만/);
  assert.doesNotMatch(text, /phrase_share|personal_share/);
}

test('Discord report only publishes allowed campaign labels and counts at the threshold', async t => {
  const report = await getDailyReportData(setup(t));
  const message = formatDiscordMessage(report);
  assert.ok(!JSON.stringify(message).includes(FREE_TEXT));
  const fields = message.embeds[0].fields.map(field => field.value);
  assertCampaigns(fields[2]);
  assert.equal(fields[0], '• 방문자: 7명\n• 문장 새로 작성: 5명 미만\n• 되새기기 실행: 5명 미만\n• 문장 은퇴: 5명 미만');
  assert.match(fields[1], /당일 되새김 8명 \(100%\)/);
  assert.match(fields[1], /2일 이상 지속 5명 미만 \(-\)/);
  assert.match(fields[3], /최고 활성일: 2026-09-09 \(7명\)/);
  assert.match(fields[3], /최저 활성일: 2026-09-07 \(5명 미만\)/);
});

test('small campaigns are pooled and rates with a small denominator are withheld', async t => {
  const report = await getDailyReportData(setup(t));
  const campaign = report.campaign_breakdown.find(row => row.utm_campaign === 'personal_share');
  campaign.visitors = 4;
  Object.assign(report.funnel_30d, { activated: 3, retired: 7 });
  const fields = formatDiscordMessage(report).embeds[0].fields.map(field => field.value);
  assert.match(fields[1], /문장 은퇴 7명 \(-\)/);
  assert.match(fields[2], /기타 \(소규모\): 방문 5명 → 작성 5명 미만 \(-\)/);
  assert.doesNotMatch(fields[2], /phrase_share|personal_share/);
});

test('NVIDIA receives the same sanitized statistics in the outgoing fetch body', async t => {
  const env = setup(t);
  const fetchMock = t.mock.method(globalThis, 'fetch', async () =>
    Response.json({ choices: [{ message: { content: '테스트 응답' } }] }));
  await generateDailyInsight(env, new Date(), 'data');
  assert.equal(fetchMock.mock.callCount(), 1);
  const [, { body }] = fetchMock.mock.calls[0].arguments;
  const prompt = JSON.parse(body).messages.find(message => message.role === 'user').content;
  assertCampaigns(prompt);
  assert.match(prompt, /활동: 방문 7명, 문장 작성 5명 미만, 되새기기 5명 미만, 문장 은퇴 5명 미만/);
  assert.match(prompt, /최저 활성일: 2026-09-07 \(5명 미만\)/);
  assert.match(prompt, /표본이 워낙 작아서\(하루 1~4명 수준\)/);
});

test('internal administrator JSON retains raw analytics', async t => {
  const env = setup(t);
  const response = await handleAdminGet(new URL('http://localhost/api/analytics/daily-report'), env);
  const report = await response.json();
  assert.equal(report.daily_snapshot.phrases_started, 3);
  assert.equal(report.daily_trend.lowest_users, 3);
  const campaign = report.campaign_breakdown.find(row => row.utm_campaign === FREE_TEXT);
  assert.equal(campaign.utm_source, FREE_SOURCE);
  assert.equal(campaign.visitors, 3);
});
