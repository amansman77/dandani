// 브라우저별 고유 사용자 ID 생성 및 관리
const USER_ID_KEY = 'dandani_user_id';

function uuidV4FromRandomValues(browserCrypto) {
  const bytes = browserCrypto.getRandomValues(new Uint8Array(16));
  // Set the UUID v4 version and RFC variant bits.
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
  return [hex.slice(0, 8), hex.slice(8, 12), hex.slice(12, 16), hex.slice(16, 20), hex.slice(20)].join('-');
}

function createUserId() {
  const browserCrypto = window.crypto;
  if (typeof browserCrypto?.randomUUID === 'function') {
    return `user_${browserCrypto.randomUUID()}`;
  }
  if (typeof browserCrypto?.getRandomValues === 'function') {
    return `user_${uuidV4FromRandomValues(browserCrypto)}`;
  }
  return `user_${Date.now()}_${Math.random().toString(36).slice(2, 11)}`;
}

export const getUserId = () => {
  const storedUserId = localStorage.getItem(USER_ID_KEY);
  if (storedUserId !== null) return storedUserId;

  const userId = createUserId();
  localStorage.setItem(USER_ID_KEY, userId);
  return userId;
};

export const clearUserId = () => {
  localStorage.removeItem(USER_ID_KEY);
  console.log('User ID cleared');
};

export const isUserIdSet = () => {
  return !!localStorage.getItem(USER_ID_KEY);
};

export const getUserIdInfo = () => {
  const userId = getUserId();
  const isInitialized = localStorage.getItem('dandani_user_initialized') === 'true';
  return {
    userId,
    isNew: !isInitialized,
    isInitialized
  };
};

export const markUserInitialized = () => {
  localStorage.setItem('dandani_user_initialized', 'true');
  console.log('User marked as initialized');
};

export const resetUserOnboarding = () => {
  localStorage.removeItem('dandani_user_initialized');
  console.log('User onboarding reset');
};

export const getOnboardingStatus = () => {
  return {
    isInitialized: localStorage.getItem('dandani_user_initialized') === 'true',
    userId: getUserId(),
    timestamp: localStorage.getItem('dandani_user_initialized_timestamp')
  };
};

export const canRestartOnboarding = () => {
  // 온보딩을 재시작할 수 있는 조건들
  return {
    hasUserId: !!localStorage.getItem(USER_ID_KEY),
    isInitialized: localStorage.getItem('dandani_user_initialized') === 'true'
  };
};
