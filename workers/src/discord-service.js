import { formatOutboundStats } from './outbound-stats.js';

const MAX_CAMPAIGN_ROWS = 8;

function formatCampaignBreakdown({ lines, omitted }) {
  if (lines.length === 0) {
    return '아직 방문 기록이 없어요.';
  }
  const shown = lines.map(line => `• ${line}`).join('\n');
  return omitted > 0 ? `${shown}\n… 외 ${omitted}개` : shown;
}

export function formatDiscordMessage(reportData) {
  const { date, daily_snapshot, funnel_30d, campaign_breakdown, daily_trend } =
    formatOutboundStats(reportData, MAX_CAMPAIGN_ROWS);

  const embed = {
    title: `📊 단단이 일일 보고서 - ${date}`,
    color: 0x00ff00,
    fields: [
      {
        name: `📅 어제 스냅샷 (${date})`,
        value: `• 방문자: ${daily_snapshot.visitors}\n• 문장 새로 작성: ${daily_snapshot.phrases_started}\n• 되새기기 실행: ${daily_snapshot.phrases_logged_users}\n• 문장 은퇴: ${daily_snapshot.phrases_retired}`,
        inline: false
      },
      {
        name: `🔻 유입 → 작성 → 지속 퍼널 (최근 30일, ${funnel_30d.period.start} ~ ${funnel_30d.period.end})`,
        value: `방문 ${funnel_30d.visitors}\n→ 문장 작성 ${funnel_30d.activated} (${funnel_30d.activation_rate})\n→ 당일 되새김 ${funnel_30d.day1_logged} (${funnel_30d.day1_log_rate})\n→ 2일 이상 지속 ${funnel_30d.retained_2plus} (${funnel_30d.retention_rate})\n문장 은퇴 ${funnel_30d.retired} (${funnel_30d.retired_rate})`,
        inline: false
      },
      {
        name: '📣 캠페인별 성과 (최근 30일)',
        value: formatCampaignBreakdown(campaign_breakdown),
        inline: false
      },
      {
        name: '📈 30일간 일별 활성 사용자 트렌드',
        value: `• 최근 7일 평균: ${daily_trend.last_7_days_avg}명\n• 최근 30일 평균: ${daily_trend.last_30_days_avg}명\n• 최고 활성일: ${daily_trend.peak_day} (${daily_trend.peak_users})\n• 최저 활성일: ${daily_trend.lowest_day} (${daily_trend.lowest_users})`,
        inline: false
      }
    ],
    footer: {
      text: `📅 생성 시간: ${new Date().toISOString()}`
    },
    timestamp: new Date().toISOString()
  };

  return {
    content: `📊 **단단이 일일 보고서** - ${date}`,
    embeds: [embed]
  };
}

export async function sendDiscordMessage(env, message) {
  const discordWebhookUrl = env.DISCORD_WEBHOOK_URL;
  if (!discordWebhookUrl) {
    throw new Error('DISCORD_WEBHOOK_URL 환경변수가 설정되지 않았습니다.');
  }

  const response = await fetch(discordWebhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(message)
  });

  if (!response.ok) {
    throw new Error(`Discord API error: ${response.status} ${response.statusText}`);
  }

  return {
    success: true,
    message: '디스코드 메시지가 성공적으로 전송되었습니다.'
  };
}
