/**
 * Generates a stable device fingerprint based on browser/device characteristics.
 * Stored in localStorage so it persists across sessions on the same browser.
 */
export function getDeviceFingerprint() {
  const STORAGE_KEY = 'aurexis_device_id';
  let stored = localStorage.getItem(STORAGE_KEY);
  if (stored) return stored;

  // Build fingerprint from available browser signals
  const nav = window.navigator;
  const screen = window.screen;
  const signals = [
    nav.userAgent,
    nav.language,
    nav.hardwareConcurrency,
    nav.maxTouchPoints,
    screen.width,
    screen.height,
    screen.colorDepth,
    Intl.DateTimeFormat().resolvedOptions().timeZone,
  ].join('|');

  // Simple hash
  let hash = 0;
  for (let i = 0; i < signals.length; i++) {
    hash = (Math.imul(31, hash) + signals.charCodeAt(i)) | 0;
  }
  const fingerprint = Math.abs(hash).toString(36) + '-' + Date.now().toString(36);
  localStorage.setItem(STORAGE_KEY, fingerprint);
  return fingerprint;
}

export function getDeviceLabel() {
  const ua = window.navigator.userAgent;
  let browser = 'Unknown Browser';
  let os = 'Unknown OS';

  if (/Chrome/.test(ua) && !/Chromium|Edg/.test(ua)) browser = 'Chrome';
  else if (/Firefox/.test(ua)) browser = 'Firefox';
  else if (/Safari/.test(ua) && !/Chrome/.test(ua)) browser = 'Safari';
  else if (/Edg/.test(ua)) browser = 'Edge';
  else if (/OPR|Opera/.test(ua)) browser = 'Opera';

  if (/Windows/.test(ua)) os = 'Windows';
  else if (/Macintosh|Mac OS/.test(ua)) os = 'macOS';
  else if (/Linux/.test(ua)) os = 'Linux';
  else if (/iPhone|iPad/.test(ua)) os = 'iOS';
  else if (/Android/.test(ua)) os = 'Android';

  return `${browser} on ${os}`;
}