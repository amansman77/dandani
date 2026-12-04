import { API_URL } from './config';
import { withUserWritesPaused } from './user-writes';
import { getUserId } from '../utils/userId';

function resetLocalData() {
  // Older web sessions can still have a PostHog identity in cookies.
  try {
    window.posthog?.reset?.();
  } finally {
    localStorage.clear();
    sessionStorage.clear();
    window.location.replace('/');
  }
}

export function deleteMyData() {
  return withUserWritesPaused(async () => {
    const response = await fetch(`${API_URL}/api/me`, {
      method: 'DELETE',
      headers: { 'X-User-ID': getUserId() },
    });
    if (!response.ok) throw new Error('Data deletion failed');
    resetLocalData();
  });
}
