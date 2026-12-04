import { getCurrentUTM } from './attribution';
import { logEvent } from './analytics-transport';
export { logEvent } from './analytics-transport';

// 챌린지·실천·AI 상담·timefold 이벤트를 남기던 함수들이 여기 있었다. 그 화면이
// 모두 사라져 부르는 곳이 없어서 2026-10-23에 걷어냈다. 이벤트 이름 자체는
// D1 CHECK 제약과 지난 데이터 때문에 허용 목록(analytics-transport.js,
// workers/src/core.js)에 그대로 남아 있다.

// D1에서 캠페인별 방문→작성→지속 퍼널을 집계한다.
export const logPageVisit = (page) => {
  logEvent('page_visit', { page, ...getCurrentUTM() });
};

export const logPhraseOnboardingShown = () => {
  logEvent('phrase_onboarding_shown', {});
};

export const logPhraseExampleUsed = (example) => {
  logEvent('phrase_example_used', { example });
};

export const logSplashShown = () => {
  logEvent('splash_shown', { ...getCurrentUTM() });
};

export const logSplashDone = (method, ms) => {
  logEvent('splash_done', { method, ms, ...getCurrentUTM() });
};

export const logSplashBypassed = () => {
  logEvent('splash_done', { method: 'bypassed', ms: 0, ...getCurrentUTM() });
};

export const logPhraseListSeen = (ms) => {
  logEvent('phrase_list_seen', { ms, ...getCurrentUTM() });
};

export const logPhraseListEngaged = (kind) => {
  logEvent('phrase_list_engaged', { kind, ...getCurrentUTM() });
};

export const logPhraseShared = (method) => {
  logEvent('phrase_shared', { method });
};

export const logPhraseDayLogged = (phraseId, loggedDays) => {
  logEvent('phrase_day_logged', { phrase_id: phraseId, logged_days: loggedDays });
};

// 온보딩 완료 이벤트
export const logOnboardingComplete = () => {
  logEvent('onboarding_complete', {});
};

// 사용자 활동 추적을 위한 자동 이벤트 로깅
let analyticsInitialized = false;

export const initAnalytics = () => {
  // 중복 초기화 방지
  if (analyticsInitialized) {
    console.debug('[Analytics] initAnalytics already called, skipping duplicate initialization');
    return;
  }
  analyticsInitialized = true;

  logPageVisit('app_load');
};
