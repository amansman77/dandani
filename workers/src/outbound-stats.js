const MIN_REPORT_COUNT = 5;
const NO_CAMPAIGN = '(캠페인 없음)';
const OTHER = '기타';
const SMALL_CAMPAIGNS = '기타 (소규모)';

const ALLOWED_SOURCES = new Set([
  'organic', 'direct', 'instagram', 'android_app', 'ios_app', 'copy', 'kakao',
  'portfolio', 'threads', 'x', 'facebook', 'youtube', 'naver', 'blog',
]);

// 새 캠페인은 여기에 등록해야 외부 보고서에 이름이 나옵니다.
const ALLOWED_CAMPAIGNS = new Set([
  NO_CAMPAIGN, 'beat3days_1001', 'launch_0908', 'personal_share',
  'instagram_profile', 'phrase_share', 'portfolio_main',
]);

function reportCount(count) {
  return count >= MIN_REPORT_COUNT ? `${count}명` : `${MIN_REPORT_COUNT}명 미만`;
}

function reportRate(numerator, denominator) {
  if (numerator < MIN_REPORT_COUNT || denominator < MIN_REPORT_COUNT) return '-';
  return `${Number(((numerator / denominator) * 100).toFixed(1))}%`;
}

function formatSnapshot(snapshot) {
  return {
    visitors: reportCount(snapshot.visitors),
    phrases_started: reportCount(snapshot.phrases_started),
    phrases_logged_users: reportCount(snapshot.phrases_logged_users),
    phrases_retired: reportCount(snapshot.phrases_retired),
  };
}

function formatFunnel(funnel) {
  const { visitors, activated, day1_logged, retained_2plus, retired } = funnel;
  return {
    period: funnel.period,
    visitors: reportCount(visitors),
    activated: reportCount(activated),
    day1_logged: reportCount(day1_logged),
    retained_2plus: reportCount(retained_2plus),
    retired: reportCount(retired),
    activation_rate: reportRate(activated, visitors),
    day1_log_rate: reportRate(day1_logged, activated),
    retention_rate: reportRate(retained_2plus, activated),
    retired_rate: reportRate(retired, activated),
  };
}

function formatTrend({
  last_7_days_avg = 0, last_30_days_avg = 0,
  peak_day = 'N/A', peak_users = 0, lowest_day = 'N/A', lowest_users = 0,
} = {}) {
  return {
    last_7_days_avg,
    last_30_days_avg,
    peak_day,
    peak_users: reportCount(peak_users),
    lowest_day,
    lowest_users: reportCount(lowest_users),
  };
}

function campaignLabel(row) {
  const source = ALLOWED_SOURCES.has(row.utm_source) ? row.utm_source : OTHER;
  const campaign = ALLOWED_CAMPAIGNS.has(row.utm_campaign) ? row.utm_campaign : OTHER;
  return campaign === NO_CAMPAIGN ? source : `${source}/${campaign}`;
}

function emptyCampaign(label) {
  return { label, visitors: 0, activated: 0, retained_2plus: 0 };
}

function addCampaignCounts(totals, row) {
  totals.visitors += row.visitors;
  totals.activated += row.activated;
  totals.retained_2plus += row.retained_2plus;
}

function formatCampaignLine({ label, visitors, activated, retained_2plus }) {
  return `${label}: 방문 ${reportCount(visitors)} → 작성 ${reportCount(activated)} (${reportRate(activated, visitors)}) → 지속 ${reportCount(retained_2plus)} (${reportRate(retained_2plus, activated)})`;
}

function formatCampaigns(rows, maxRows) {
  const groups = new Map();
  for (const row of rows) {
    const label = campaignLabel(row);
    const totals = groups.get(label) ?? emptyCampaign(label);
    addCampaignCounts(totals, row);
    groups.set(label, totals);
  }

  const largeCampaigns = [];
  const smallCampaigns = emptyCampaign(SMALL_CAMPAIGNS);
  for (const row of groups.values()) {
    if (row.visitors >= MIN_REPORT_COUNT) largeCampaigns.push(row);
    else addCampaignCounts(smallCampaigns, row);
  }

  const hasSmallCampaigns = smallCampaigns.visitors > 0;
  const limit = hasSmallCampaigns ? maxRows - 1 : maxRows;
  const visibleRows = largeCampaigns.sort((a, b) => b.visitors - a.visitors).slice(0, limit);
  if (hasSmallCampaigns) visibleRows.push(smallCampaigns);
  return {
    lines: visibleRows.map(formatCampaignLine),
    omitted: largeCampaigns.length + Number(hasSmallCampaigns) - visibleRows.length,
  };
}

export function formatOutboundStats(report, maxCampaignRows) {
  return {
    date: report.date,
    daily_snapshot: formatSnapshot(report.daily_snapshot),
    funnel_30d: formatFunnel(report.funnel_30d),
    campaign_breakdown: formatCampaigns(report.campaign_breakdown ?? [], maxCampaignRows),
    daily_trend: formatTrend(report.daily_trend),
  };
}
