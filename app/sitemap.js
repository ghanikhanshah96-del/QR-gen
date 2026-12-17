import { SITE } from '@/lib/config';
import { TOOLS } from '@/content/tools';
import { GUIDES } from '@/content/guides';
import { BLOGS, getBlogsByAuthor } from '@/content/blogs';
import { LEGAL_PAGES } from '@/content/legal';
import { AUTHORS } from '@/content/authors';

export const dynamic = 'force-static';

/**
 * lastmod = the date each page's main content last changed meaningfully, never the build time.
 * Update `updated` on a page's entry in content/*.js (or the constants below) when you change it.
 * File-viewer links (/f/...) are private user content and are deliberately not listed.
 */
const HOME_UPDATED = '2026-12-17';
const REPAIR_UPDATED = '2026-12-17';

const iso = (date) => (date ? new Date(`${date}T00:00:00Z`) : undefined);
const latest = (dates) => dates.filter(Boolean).sort().at(-1);

/** Legal pages store a display date such as "December 17, 2026". */
function legalDate(text) {
  if (!text) return undefined;
  const d = new Date(`${text} 00:00:00 UTC`);
  return Number.isNaN(d.getTime()) ? undefined : d;
}

export default function sitemap() {
  const base = SITE.url.replace(/\/$/, '');
  const blogDate = (b) => b.updated || b.date;

  return [
    { url: `${base}/`, lastModified: iso(HOME_UPDATED) },
    ...TOOLS.map((t) => ({ url: `${base}/${t.dir}/`, lastModified: iso(t.updated) })),
    { url: `${base}/qr-code-repair/`, lastModified: iso(REPAIR_UPDATED) },
    { url: `${base}/guides/`, lastModified: iso(latest(GUIDES.map((g) => g.updated))) },
    ...GUIDES.map((g) => ({ url: `${base}/guides/${g.dir}/`, lastModified: iso(g.updated) })),
    { url: `${base}/blogs/`, lastModified: iso(latest(BLOGS.map(blogDate))) },
    ...BLOGS.map((b) => ({ url: `${base}/blogs/${b.slug}/`, lastModified: iso(blogDate(b)) })),
    ...AUTHORS.map((a) => ({
      url: `${base}/authors/${a.slug}/`,
      lastModified: iso(latest(getBlogsByAuthor(a.slug).map(blogDate))),
    })),
    ...LEGAL_PAGES.map((p) => ({ url: `${base}/${p.file}`, lastModified: legalDate(p.updated) })),
  ];
}
