import { HttpError, isUserDeletedError } from './http-errors.js';

export const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Client-Timezone, X-Client-Time, X-User-ID, X-Session-ID, X-Started-At, User-Agent, CF-Connecting-IP',
  'Access-Control-Max-Age': '86400',
};

const ALLOWED_EVENT_TYPES = [
  'page_visit',
  'practice_view',
  'practice_complete',
  'feedback_submit',
  'challenge_start',
  'challenge_complete',
  'challenge_selected',
  'challenge_upsell_shown',
  'challenge_upsell_declined',
  'challenge_day_logged',
  'phrase_onboarding_shown',
  'phrase_example_used',
  'phrase_start',
  'phrase_day_logged',
  'phrase_retired',
  'phrase_shared',
  'splash_shown',
  'splash_done',
  'phrase_list_seen',
  'phrase_list_engaged',
  'ai_chat_start',
  'ai_chat_message',
  'timefold_envelope_create',
  'onboarding_complete'
];

export function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders
    }
  });
}

export function getRequiredUserId(request) {
  const userId = request.headers.get('X-User-ID');
  if (!userId || !userId.trim()) {
    throw new HttpError(400, 'X-User-ID header is required');
  }
  return userId.trim();
}

function getDeviceClass(userAgent) {
  if (/\bAndroid\b/i.test(userAgent)) return 'android';
  if (/\b(?:iPhone|iPad|iPod)\b/i.test(userAgent)) return 'ios';
  if (/\bWindows NT\b/i.test(userAgent)) return 'windows';
  if (/\bMacintosh\b/i.test(userAgent)) return 'macos';
  if (/\bCrOS\b/i.test(userAgent)) return 'chromeos';
  if (/\bLinux\b/i.test(userAgent)) return 'linux';
  return 'unknown';
}

export async function logUserEvent(env, request, eventType, eventData = {}) {
  try {
    if (!ALLOWED_EVENT_TYPES.includes(eventType)) {
      console.warn({ event: 'analytics_event_rejected' });
      return;
    }

    const userId = request.headers.get('X-User-ID')?.trim() || 'anonymous';
    const sessionId = request.headers.get('X-Session-ID') || `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const deviceClass = getDeviceClass(request.headers.get('User-Agent') || '');

    await env.DB.prepare(`
      INSERT INTO user_events (user_id, event_type, event_data, session_id, user_agent)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      userId,
      eventType,
      JSON.stringify(eventData),
      sessionId,
      deviceClass
    ).run();
  } catch (error) {
    if (isUserDeletedError(error)) return;
    console.error({ event: 'analytics_write_failed', error_type: error.name });
  }
}

export function getUTCDate(date = new Date()) {
  return date.toISOString().split('T')[0];
}
