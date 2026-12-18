import { sanitizeText } from './sanitize.js';

const DANGEROUS = /^(javascript|data|vbscript):/i;

export function normalizeUrl(raw) {
  const value = sanitizeText(String(raw ?? '').trim(), 2048);
  if (!value) return { ok: false, error: 'Enter a URL.' };

  let candidate = value;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    candidate = `https://${candidate}`;
  }

  if (DANGEROUS.test(candidate)) {
    return { ok: false, error: 'This URL protocol is not allowed.' };
  }

  let url;
  try {
    url = new URL(candidate);
  } catch {
    return { ok: false, error: 'Enter a valid URL (e.g. https://example.com).' };
  }

  if (!['http:', 'https:', 'mailto:', 'tel:', 'sms:'].includes(url.protocol)) {
    return { ok: false, error: 'Only http, https, mailto, tel, and sms URLs are supported.' };
  }

  return { ok: true, value: url.href, url };
}

export function validateHttpUrl(raw) {
  const result = normalizeUrl(raw);
  if (!result.ok) return result;
  if (!['http:', 'https:'].includes(result.url.protocol)) {
    return { ok: false, error: 'Use an http or https web address.' };
  }
  // A real web host: a domain with a dot (example.com, xn--…), localhost, or an IP address.
  const host = result.url.hostname;
  const validHost =
    host === 'localhost' ||
    /^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z0-9-]{2,63}$/i.test(host) ||
    /^(25[0-5]|2[0-4]\d|1?\d?\d)(\.(25[0-5]|2[0-4]\d|1?\d?\d)){3}$/.test(host) ||
    /^\[[0-9a-f:.]+\]$/i.test(host);
  if (!validHost) {
    return { ok: false, error: 'Enter a valid web address, for example https://example.com.' };
  }
  return result;
}
