import { sendUserWrite } from '../api/user-writes';
import { getUserId } from '../utils/userId';
import { getClientTimeHeaders } from '../utils/clientTime';
import { API_URL } from '../api/config';
const BACKEND_ALLOWED_EVENT_TYPES = new Set([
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
]);

function getSessionId() {
  let sessionId = sessionStorage.getItem('dandani_session_id');
  if (!sessionId) {
    sessionId = `session_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
    sessionStorage.setItem('dandani_session_id', sessionId);
  }
  return sessionId;
}

export async function logEvent(eventType, eventData = {}) {
  try {
    const userId = getUserId();
    if (!BACKEND_ALLOWED_EVENT_TYPES.has(eventType)) return;
    const response = await sendUserWrite(`${API_URL}/api/analytics/event`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-ID': userId,
        'X-Session-ID': getSessionId(),
        ...getClientTimeHeaders(),
      },
      body: JSON.stringify({ event_type: eventType, event_data: eventData }),
    });
    if (!response.ok) console.debug({ event: 'analytics_request_failed', status: response.status });
  } catch (error) {
    // Storage/network failures must not interrupt the user's phrase action.
    console.debug({ event: 'analytics_unavailable', error_type: error.name });
  }
}
