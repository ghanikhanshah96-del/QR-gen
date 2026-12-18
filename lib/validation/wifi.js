import { LIMITS } from '../config.js';
import { sanitizeText, stripControlChars } from './sanitize.js';

export function validateWifi({ ssid, password, security, hidden }) {
  const cleanSsid = stripControlChars(sanitizeText(ssid, LIMITS.maxWifiSsid)).trim();
  if (!cleanSsid) return { ok: false, error: 'Enter the network name (SSID).' };

  const sec = ['WPA', 'WEP', 'nopass'].includes(security) ? security : 'WPA';
  const pass = stripControlChars(sanitizeText(password, LIMITS.maxWifiPassword));

  if (sec !== 'nopass' && !pass) {
    return { ok: false, error: 'Enter the Wi-Fi password, or choose “None” security.' };
  }

  // WPA/WPA2/WPA3 passphrases are 8–63 characters (or a 64-digit hex key); shorter ones can never connect.
  if (sec === 'WPA' && !(pass.length >= 8 && pass.length <= 63) && !/^[0-9a-f]{64}$/i.test(pass)) {
    return { ok: false, error: 'WPA passwords are 8 to 63 characters. Check the password.' };
  }

  return {
    ok: true,
    value: {
      ssid: cleanSsid,
      password: sec === 'nopass' ? '' : pass,
      security: sec,
      hidden: Boolean(hidden),
    },
  };
}

/** Escape special characters for WIFI: QR payload format. */
export function escapeWifiField(value) {
  return String(value).replace(/([\\;,:"])/g, '\\$1');
}
