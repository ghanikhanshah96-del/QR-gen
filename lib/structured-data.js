import { SITE } from '@/lib/config';

const BASE = SITE.url.replace(/\/$/, '');
export const abs = (path) => `${BASE}${path}`;

export const ORGANIZATION = {
  '@type': 'Organization',
  '@id': `${BASE}/#organization`,
  name: SITE.name,
  url: `${BASE}/`,
  logo: abs('/icons/android-chrome-512x512.png'),
  email: 'hello@generateqrfast.com',
};

export const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${BASE}/#website`,
  name: SITE.name,
  url: `${BASE}/`,
  publisher: { '@id': `${BASE}/#organization` },
};

/** @param {{ name: string, path: string }[]} items Home is added automatically. */
export function breadcrumb(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [{ name: 'Home', path: '/' }, ...items].map((it, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: it.name,
      item: abs(it.path),
    })),
  };
}

export const stripTags = (html) => String(html).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
