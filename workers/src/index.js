import { getUTCDate } from './core.js';
import { getDailyReportData } from './analytics-service.js';
import { formatDiscordMessage, sendDiscordMessage } from './discord-service.js';
import { generateDailyInsight, formatInsightMessage } from './insight-service.js';
import { handleRequest } from './router.js';
import { formatSealMessage, sealLedger } from './nuv-anchor-service.js';
import { redactUserIds } from './log-safety.js';

// 기존 cron trigger 한 슬롯을 공유하고 UTC 시/분으로 작업을 분기한다.
const REPORT_UTC_HOUR = 9;
const REPORT_UTC_MINUTE = 0;
const EVENT_CLEANUP_UTC_HOUR = 9;
const EVENT_CLEANUP_UTC_MINUTE = 30;
const EVENT_RETENTION_WINDOW = '-365 days';
const TOMBSTONE_RETENTION_WINDOW = '-48 hours';
const CLEANUP_BATCH_SIZE = 500;
const CLEANUP_MAX_BATCHES = 10;
const INSIGHT_UTC_HOUR = 22;
const INSIGHT_UTC_MINUTE = 30;
const SEAL_UTC_HOUR = 15;
const SEAL_UTC_MINUTE = 30;

function cronErrorDetails(event, error) {
  return {
    event,
    error_type: redactUserIds(String(error?.name ?? 'Error')),
    message: redactUserIds(String(error?.message ?? error)),
  };
}

async function sendErrorToDiscord(env, title, redactedMessage) {
  try {
    const errorMessage = {
      content: `❌ **${title}**`,
      embeds: [
        {
          title: `❌ ${title}`,
          color: 0xff0000,
          fields: [
            {
              name: '에러 메시지',
              value: `\`\`\`${redactedMessage}\`\`\``,
              inline: false
            },
            {
              name: '발생 시간',
              value: new Date().toISOString(),
              inline: false
            }
          ],
          timestamp: new Date().toISOString()
        }
      ]
    };

    await sendDiscordMessage(env, errorMessage);
  } catch (discordError) {
    console.error(cronErrorDetails('discord_error_notification_failed', discordError));
  }
}

async function reportCronFailure(env, event, title, error) {
  const details = cronErrorDetails(event, error);
  console.error(details);
  await sendErrorToDiscord(env, title, details.message);
}

async function runDailyReport(env) {
  try {
    console.log('일일 보고서 Cron Job 시작:', new Date().toISOString());

    const reportData = await getDailyReportData(env);
    const discordMessage = formatDiscordMessage(reportData);
    const result = await sendDiscordMessage(env, discordMessage);

    console.log('일일 보고서 전송 완료:', result);
  } catch (error) {
    await reportCronFailure(env, 'daily_report_failed', '단단이 일일 보고서 전송 실패', error);
  }
}

async function deleteExpiredUsageEvents(db, scheduled) {
  // page_visit dates also count reflection days (phrase-dates.js), so old visits keep only
  // user and time; every other usage event older than a year is deleted.
  const scrubVisits = db.prepare(`
    UPDATE user_events SET event_data = '{}', session_id = NULL, user_agent = NULL
    WHERE id IN (
      SELECT id FROM user_events
      WHERE event_type = 'page_visit' AND created_at < datetime(?, ?)
        AND (event_data != '{}' OR session_id IS NOT NULL OR user_agent IS NOT NULL)
      ORDER BY created_at, id
      LIMIT ?
    )
  `).bind(scheduled.toISOString(), EVENT_RETENTION_WINDOW, CLEANUP_BATCH_SIZE);
  const deleteBatch = db.prepare(`
    DELETE FROM user_events
    WHERE id IN (
      SELECT id FROM user_events
      WHERE event_type != 'page_visit' AND created_at < datetime(?, ?)
      ORDER BY created_at, id
      LIMIT ?
    )
  `).bind(scheduled.toISOString(), EVENT_RETENTION_WINDOW, CLEANUP_BATCH_SIZE);

  let deleted = 0;
  let scrubbed = 0;
  for (let batch = 0; batch < CLEANUP_MAX_BATCHES; batch += 1) {
    const { meta } = await deleteBatch.run();
    deleted += meta.changes;
    if (meta.changes < CLEANUP_BATCH_SIZE) break;
  }
  for (let batch = 0; batch < CLEANUP_MAX_BATCHES; batch += 1) {
    const { meta } = await scrubVisits.run();
    scrubbed += meta.changes;
    if (meta.changes < CLEANUP_BATCH_SIZE) break;
  }
  console.log({ event: 'usage_event_retention_completed', scheduled_at: scheduled.toISOString(), deleted, scrubbed });
}

async function deleteExpiredTombstones(db, scheduled) {
  const deleteBatch = db.prepare(`
    DELETE FROM deleted_user_tombstones
    WHERE user_id IN (
      SELECT user_id FROM deleted_user_tombstones
      WHERE deleted_at < datetime(?, ?)
      ORDER BY deleted_at, user_id
      LIMIT ?
    )
  `).bind(scheduled.toISOString(), TOMBSTONE_RETENTION_WINDOW, CLEANUP_BATCH_SIZE);

  let deleted = 0;
  for (let batch = 0; batch < CLEANUP_MAX_BATCHES; batch += 1) {
    const { meta } = await deleteBatch.run();
    deleted += meta.changes;
    if (meta.changes < CLEANUP_BATCH_SIZE) break;
  }
  console.log({ event: 'deleted_user_tombstone_retention_completed', scheduled_at: scheduled.toISOString(), deleted });
}

async function runLedgerSeal(env, scheduled) {
  try {
    const seal = await sealLedger(env, scheduled);
    if (!seal?.created) {
      console.log('누브 장부 봉인: 새로 봉인할 것 없음', seal?.day || '(장부 비어 있음)');
      return;
    }
    await sendDiscordMessage(env, formatSealMessage(seal));
  } catch (error) {
    await reportCronFailure(env, 'ledger_seal_failed', '누브 장부 봉인 실패', error);
  }
}

async function runDailyInsight(env) {
  try {
    console.log('일일 인사이트 Cron Job 시작:', new Date().toISOString());

    const insight = await generateDailyInsight(env);
    if (!insight) {
      console.log('오늘은 UX 관찰 차례 — 로컬 Playwright 자동화가 처리하므로 Worker는 스킵');
      return;
    }
    const discordMessage = formatInsightMessage(insight.category, insight.insightText, getUTCDate());
    const result = await sendDiscordMessage(env, discordMessage);

    console.log('일일 인사이트 전송 완료:', result);
  } catch (error) {
    await reportCronFailure(env, 'daily_insight_failed', '단단이 일일 인사이트 전송 실패', error);
  }
}

export default {
  async fetch(request, env) {
    return handleRequest(request, env);
  },

  async scheduled(event, env) {
    const scheduled = new Date(event.scheduledTime);
    const hour = scheduled.getUTCHours();
    const minute = scheduled.getUTCMinutes();

    if (hour === INSIGHT_UTC_HOUR && minute === INSIGHT_UTC_MINUTE) {
      await runDailyInsight(env);
      return;
    }
    if (hour === SEAL_UTC_HOUR && minute === SEAL_UTC_MINUTE) {
      await runLedgerSeal(env, scheduled);
      return;
    }
    if (hour === REPORT_UTC_HOUR && minute === REPORT_UTC_MINUTE) {
      await runDailyReport(env);
      return;
    }
    if (hour === EVENT_CLEANUP_UTC_HOUR && minute === EVENT_CLEANUP_UTC_MINUTE) {
      await deleteExpiredUsageEvents(env.DB, scheduled);
      await deleteExpiredTombstones(env.DB, scheduled);
      return;
    }
    console.log('해당 시각엔 예약된 작업 없음 (no-op):', scheduled.toISOString());
  }
};
