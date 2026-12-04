// Lightweight, privacy-respecting visit tracker that feeds the admin
// panel's "Статистика" page (see GET /api/admin/analytics in server.ts).
//
// No IP address, name or phone number is ever read or sent. Only a random,
// client-generated anonymous id pair (one per browser/device that persists
// in localStorage, one per tab session that lives in sessionStorage) plus
// the current path, the referrer of the very first pageview in a session,
// and a coarse device-type guess (mobile/tablet/desktop) from the user
// agent string. This file is only imported by apps/web's own App.tsx, so
// it never runs for /admin or /bot (the Telegram mini app) -- only the
// public marketing/catalog site is tracked.
//
// A tracking failure here must NEVER affect the visitor's actual page —
// every call below is wrapped so it fails silently.

const VISITOR_ID_KEY = 'sanso_visitor_id';
const SESSION_ID_KEY = 'sanso_session_id';

function uuid(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  // Fallback for the rare browser without crypto.randomUUID.
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

function getOrCreateVisitorId(): string {
  try {
    let id = localStorage.getItem(VISITOR_ID_KEY);
    if (!id) {
      id = uuid();
      localStorage.setItem(VISITOR_ID_KEY, id);
    }
    return id;
  } catch {
    return uuid();
  }
}

function getOrCreateSessionId(): string {
  try {
    let id = sessionStorage.getItem(SESSION_ID_KEY);
    if (!id) {
      id = uuid();
      sessionStorage.setItem(SESSION_ID_KEY, id);
    }
    return id;
  } catch {
    return uuid();
  }
}

function detectDeviceType(): 'mobile' | 'tablet' | 'desktop' {
  const ua = navigator.userAgent || '';
  if (/iPad|Tablet|Nexus 7|Nexus 10|KFAPWI/i.test(ua)) return 'tablet';
  if (/Mobi|Android|iPhone|iPod/i.test(ua)) return 'mobile';
  return 'desktop';
}

interface ActivePageView {
  id: string | number;
  token: string;
  startedAt: number;
}

let activePageView: ActivePageView | null = null;
let isFirstPageViewInSession = true;

function sendDurationBeacon(view: ActivePageView | null) {
  if (!view) return;
  const durationSeconds = Math.round((Date.now() - view.startedAt) / 1000);
  if (durationSeconds <= 0) return;
  const payload = JSON.stringify({ id: view.id, token: view.token, durationSeconds });
  try {
    if (navigator.sendBeacon) {
      navigator.sendBeacon('/api/track/duration', new Blob([payload], { type: 'application/json' }));
    } else {
      fetch('/api/track/duration', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: payload,
        keepalive: true,
      }).catch(() => {});
    }
  } catch {
    // ignore
  }
}

/** Call once per route change (including the very first page load). */
export function trackPageView(path: string): void {
  // Flush the previous page's time-on-page before starting to track the new one.
  sendDurationBeacon(activePageView);
  activePageView = null;

  const payload = {
    visitorId: getOrCreateVisitorId(),
    sessionId: getOrCreateSessionId(),
    path,
    referrer: isFirstPageViewInSession ? document.referrer || '' : '',
    deviceType: detectDeviceType(),
  };
  isFirstPageViewInSession = false;

  fetch('/api/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
    keepalive: true,
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      if (data && data.id != null && data.token) {
        activePageView = { id: data.id, token: data.token, startedAt: Date.now() };
      }
    })
    .catch(() => {
      // ignore — tracking is best-effort
    });
}

let listenersBound = false;

/** Call once on app mount to flush time-on-page when the tab is hidden/closed. */
export function initAnalytics(): void {
  if (listenersBound || typeof window === 'undefined') return;
  listenersBound = true;

  window.addEventListener('pagehide', () => sendDurationBeacon(activePageView));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') sendDurationBeacon(activePageView);
  });
}
