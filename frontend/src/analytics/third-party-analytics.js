import { Capacitor } from '@capacitor/core';

const GA_MEASUREMENT_ID = 'G-DE4BQNRB4G';
const GOOGLE_TAG_ID = 'dandani-google-tag';

export function shouldLoadThirdPartyAnalytics() {
  return typeof window !== 'undefined' && !Capacitor.isNativePlatform();
}

export function loadGoogleAnalytics() {
  if (!shouldLoadThirdPartyAnalytics() || document.getElementById(GOOGLE_TAG_ID)) return;

  window.dataLayer = window.dataLayer || [];
  window.gtag = function gtag() {
    window.dataLayer.push(arguments);
  };
  window.gtag('js', new Date());
  window.gtag('config', GA_MEASUREMENT_ID);

  const script = document.createElement('script');
  script.id = GOOGLE_TAG_ID;
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
  document.head.appendChild(script);
}
