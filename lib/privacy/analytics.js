/**
 * Google Analytics 4 events for GenerateQRFast.
 *
 * Privacy rule: only the parameters listed in SAFE_PARAMS are ever sent, and each must be a short
 * label from a fixed set (a QR type, a file format, a contact topic...). QR payloads, Wi-Fi
 * passwords, phone numbers, email addresses, vCard data, file links, decryption keys and message
 * text are never passed here, and anything not on the list is dropped.
 */

const SAFE_PARAMS = {
  qr_type: /^[a-z-]{2,20}$/,
  file_format: /^(png|svg|jpg)$/,
  upload_kind: /^(image|video|file)$/,
  contact_category: /^[A-Za-z ]{3,40}$/,
};

const sentOnce = new Set();

/**
 * @param {'qr_generated'|'qr_downloaded'|'qr_type_selected'|'qr_repair_success'|'qr_repair_failed'|'file_upload_completed'|'contact_form_submitted'} name
 * @param {Record<string, string>} [params]
 * @param {{ once?: boolean }} [options] once: send this event+params combination only once per page view
 */
export function trackEvent(name, params = {}, { once = false } = {}) {
  if (typeof window === 'undefined' || typeof window.gtag !== 'function') return;

  const safe = {};
  for (const [key, value] of Object.entries(params)) {
    const rule = SAFE_PARAMS[key];
    if (rule && typeof value === 'string' && rule.test(value)) safe[key] = value;
  }

  if (once) {
    const id = `${name}:${JSON.stringify(safe)}`;
    if (sentOnce.has(id)) return;
    sentOnce.add(id);
  }

  try {
    window.gtag('event', name, safe);
  } catch {
    /* analytics must never break the page */
  }
}
