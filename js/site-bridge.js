/**
 * E-Pliances <-> E-Bulsa — Live 2-Website Link & Cross-Origin Session Bridge
 *
 * Links the two standalone websites seamlessly:
 *   • E-Pliances (E-Commerce) : http://localhost:8097  (or custom production URL)
 *   • E-Bulsa    (E-Wallet)   : http://localhost:8098  (or custom production URL)
 *
 * Supports both live Firebase Auth/Firestore sync AND instant local/cross-port
 * handoff via compact URL-hash payloads (#ebulsa_auth=... / #ebulsa_sync=...).
 */

const EBULSA_URL_STORAGE_KEY = 'epliances_linked_ebulsa_url_v1';

// Configure your deployed E-Bulsa URL here when publishing online
const DEFAULT_PROD_EBULSA_URL = 'https://e-bulsa.vercel.app';
const DEFAULT_LOCAL_EBULSA_URL = 'http://localhost:8098';

export function getEBulsaSiteUrl() {
  try {
    const custom = localStorage.getItem(EBULSA_URL_STORAGE_KEY);
    if (custom && /^https?:\/\//i.test(custom.trim())) {
      return custom.trim().replace(/\/+$/, '');
    }
  } catch (_) {
    // ignore
  }
  const host = window.location.hostname || '';
  if (!host || host === 'localhost' || host === '127.0.0.1' || host === '[::1]') {
    return DEFAULT_LOCAL_EBULSA_URL;
  }
  return DEFAULT_PROD_EBULSA_URL;
}

export function encodeBridgePayload(obj) {
  const json = JSON.stringify(obj);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export function decodeBridgePayload(token) {
  try {
    const padded = String(token || '').replace(/-/g, '+').replace(/_/g, '/');
    const padLen = (4 - (padded.length % 4)) % 4;
    const bin = atob(padded + '='.repeat(padLen));
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i);
    }
    const json = new TextDecoder().decode(bytes);
    return JSON.parse(json);
  } catch (_) {
    return null;
  }
}

/**
 * Redirects shopper directly to the actual E-Bulsa website to sign in or register,
 * passing the exact return URL so E-Bulsa returns the authenticated wallet automatically.
 */
export function redirectToEBulsaAuth({ mode = 'login', resume = '' } = {}) {
  const base = getEBulsaSiteUrl();
  const returnUrlObj = new URL(window.location.href.split('#')[0]);
  if (resume) {
    returnUrlObj.searchParams.set('resume', resume);
  } else {
    returnUrlObj.searchParams.delete('resume');
  }
  const target = new URL(`${base}/pages/auth.html`);
  target.searchParams.set('partner', 'epliances');
  target.searchParams.set('returnUrl', returnUrlObj.toString());
  if (mode === 'signup') {
    target.hash = '#signup';
  }
  window.location.href = target.toString();
}

/**
 * Navigates from E-Pliances to the linked E-Bulsa wallet dashboard,
 * carrying any latest local balance/points/order updates so both websites stay in sync.
 */
export function openLinkedEBulsaWallet({ user = null, recentTx = null, recentOrder = null } = {}) {
  const base = getEBulsaSiteUrl();
  const target = new URL(`${base}/index.html`);
  target.searchParams.set('from', 'epliances');

  if (user) {
    const syncPacket = {
      v: 1,
      ts: Date.now(),
      uid: user.uid,
      email: user.email || '',
      phone: user.phone || '',
      balance: Number(user.balance) || 0,
      loyaltyTier: user.loyaltyTier || 'Starter',
      annualSpend: Number(user.annualSpend) || 0,
      availablePoints: Math.max(0, Math.floor(Number(user.availablePoints) || 0)),
      pendingPoints: Math.max(0, Math.floor(Number(user.pendingPoints) || 0)),
      recentTx: recentTx || null,
      recentOrder: recentOrder || null
    };
    target.hash = `#ebulsa_sync=${encodeBridgePayload(syncPacket)}`;
  }

  window.location.href = target.toString();
}

/**
 * Reads and clears any incoming #ebulsa_auth=<token> handoff from the E-Bulsa website.
 */
export function consumeIncomingEBulsaAuth() {
  const hash = window.location.hash || '';
  const match = hash.match(/ebulsa_auth=([A-Za-z0-9\-_]+)/);
  if (!match) return null;

  const payload = decodeBridgePayload(match[1]);
  try {
    const cleanUrl = window.location.pathname + window.location.search;
    window.history.replaceState(null, '', cleanUrl);
  } catch (_) {
    // ignore
  }
  return payload;
}

export function consumeResumeAction() {
  try {
    const url = new URL(window.location.href);
    const resume = url.searchParams.get('resume') || '';
    if (resume) {
      url.searchParams.delete('resume');
      window.history.replaceState(null, '', url.pathname + url.search + url.hash);
    }
    return resume;
  } catch (_) {
    return '';
  }
}
