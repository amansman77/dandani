import { loadGoogleAnalytics, shouldLoadThirdPartyAnalytics } from './third-party-analytics';

const googleTag = () => document.querySelector('script[src^="https://www.googletagmanager.com/"]');

afterEach(() => {
  googleTag()?.remove();
  delete window.dataLayer;
  delete window.gtag;
  delete window.androidBridge;
  delete window.webkit;
});

test.each(['ios', 'android'])('external analytics stays disabled on native %s', platform => {
  if (platform === 'android') window.androidBridge = {};
  else window.webkit = { messageHandlers: { bridge: {} } };
  expect(shouldLoadThirdPartyAnalytics()).toBe(false);
  loadGoogleAnalytics();
  expect(googleTag()).toBeNull();
  expect(window.dataLayer).toBeUndefined();
});

test('web loads the Google tag and queues its existing configuration once', () => {
  expect(shouldLoadThirdPartyAnalytics()).toBe(true);
  loadGoogleAnalytics();
  loadGoogleAnalytics();

  const tag = googleTag();
  expect(tag.async).toBe(true);
  const measurementId = new URL(tag.src).searchParams.get('id');
  expect(measurementId).toMatch(/^G-/);
  expect(window.dataLayer.map(entry => Array.from(entry))).toEqual([
    ['js', expect.any(Date)], ['config', measurementId],
  ]);
});
