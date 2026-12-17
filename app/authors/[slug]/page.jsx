import Link from 'next/link';
import { AUTHORS, getAuthor, authorHref } from '@/content/authors';
import { getBlogsByAuthor, formatBlogDate } from '@/content/blogs';
import { PostCard } from '@/components/BlogIndexClient';
import JsonLd from '@/components/JsonLd';
import { abs, breadcrumb, ORGANIZATION } from '@/lib/structured-data';

// Only the authors listed in content/authors.js exist; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return AUTHORS.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const author = getAuthor(slug);
  if (!author) return {};
  const count = getBlogsByAuthor(author.slug).length;
  const description = `${author.name} has published ${count} QR code tutorials and guides on GenerateQRFast. Read their articles on creating, scanning, sharing, printing, and securing QR codes.`;
  return {
    title: { absolute: `${author.name} – Author Profile | GenerateQRFast` },
    description,
    alternates: { canonical: authorHref(author) },
    openGraph: { type: 'profile', title: `${author.name} | GenerateQRFast`, description, url: authorHref(author) },
  };
}

/** Newest first, using the updated date when there is one. */
const byLatest = (a, b) => (b.updated || b.date).localeCompare(a.updated || a.date);

export default async function AuthorPage({ params }) {
  const { slug } = await params;
  const author = getAuthor(slug);
  const posts = getBlogsByAuthor(author.slug).sort(byLatest);
  const categories = [...new Set(posts.map((p) => p.category))];
  const firstDate = posts.map((p) => p.date).sort()[0];
  const lastUpdate = posts.map((p) => p.updated || p.date).sort().at(-1);
  const url = abs(authorHref(author));

  const stats = [
    { value: posts.length, label: posts.length === 1 ? 'Article published' : 'Articles published' },
    { value: categories.length, label: categories.length === 1 ? 'Topic covered' : 'Topics covered' },
    { value: firstDate ? formatBlogDate(firstDate) : '—', label: 'Publishing since' },
    { value: lastUpdate ? formatBlogDate(lastUpdate) : '—', label: 'Last updated' },
  ];

  return (
    <div className="site-container py-10 sm:py-14">
      <JsonLd
        data={[
          {
            '@type': 'ProfilePage',
            '@id': url,
            url,
            name: `${author.name} – Author Profile`,
            dateModified: lastUpdate,
            mainEntity: {
              '@type': 'Organization',
              name: author.name,
              url,
              description: author.bio[0],
              parentOrganization: ORGANIZATION,
              knowsAbout: author.expertise,
            },
            hasPart: posts.map((p) => ({
              '@type': 'BlogPosting',
              headline: p.heading,
              url: abs(`/blogs/${p.slug}/`),
              datePublished: p.date,
              dateModified: p.updated || p.date,
            })),
          },
          breadcrumb([
            { name: 'Blog', path: '/blogs/' },
            { name: author.name, path: authorHref(author) },
          ]),
        ]}
      />

      <nav className="text-sm text-ink-500" aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center gap-2">
          <li>
            <Link className="hover:text-brand-700" href="/">
              Home
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <Link className="hover:text-brand-700" href="/blogs/">
              Blog
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-ink-800 dark:text-ink-100" aria-current="page">
            {author.name}
          </li>
        </ol>
      </nav>

      <section className="panel mt-6 animate-rise-in p-6 sm:p-10">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start">
          {author.image ? (
            <img
              src={author.image}
              alt={author.name}
              width={112}
              height={112}
              className="size-24 shrink-0 rounded-full object-cover sm:size-28"
            />
          ) : (
            <span
              className="grid size-24 shrink-0 place-items-center rounded-full bg-brand-600 text-3xl font-bold text-white dark:bg-brand-500 dark:text-ink-950 sm:size-28"
              aria-hidden="true"
            >
              {author.initials}
            </span>
          )}
          <div className="min-w-0">
            <p className="pill w-fit">Author</p>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink-950 dark:text-white sm:text-4xl">
              {author.name}
            </h1>
            <p className="mt-1 font-medium text-brand-800 dark:text-brand-300">{author.role}</p>
            <div className="mt-4 max-w-3xl space-y-3 leading-relaxed text-ink-600 dark:text-ink-300">
              {author.bio.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>
        </div>

        <dl className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="rounded-xl border p-4" style={{ borderColor: 'var(--border)', background: 'var(--surface-soft)' }}>
              <dt className="text-xs font-medium uppercase tracking-wide text-ink-500 dark:text-ink-400">{s.label}</dt>
              <dd className="mt-1 text-xl font-semibold text-ink-950 dark:text-white">{s.value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 grid gap-6 lg:grid-cols-2">
          <div>
            <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Areas of focus</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {author.expertise.map((e) => (
                <li key={e} className="rounded-full border px-3 py-1 text-sm text-ink-700 dark:text-ink-200" style={{ borderColor: 'var(--border)' }}>
                  {e}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Topics written about</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {categories.map((c) => (
                <li key={c} className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-800 dark:bg-brand-950 dark:text-brand-300">
                  {c} · {posts.filter((p) => p.category === c).length}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="mt-8 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
          How we write and correct articles is described in our{' '}
          <Link className="font-semibold text-brand-800 underline dark:text-brand-300" href="/editorial-policy.html">
            Editorial Policy
          </Link>
          . Found a mistake or have a question?{' '}
          <Link className="font-semibold text-brand-800 underline dark:text-brand-300" href="/contact.html">
            Contact us
          </Link>{' '}
          or email{' '}
          <a className="font-semibold text-brand-800 underline dark:text-brand-300" href={`mailto:${author.email}`}>
            {author.email}
          </a>
          . Learn more{' '}
          <Link className="font-semibold text-brand-800 underline dark:text-brand-300" href="/about.html">
            about GenerateQRFast
          </Link>
          .
        </p>
      </section>

      <section className="mt-12" aria-labelledby="author-articles">
        <h2 id="author-articles" className="font-display text-2xl font-semibold tracking-tight text-ink-950 dark:text-white">
          Articles by {author.name} ({posts.length})
        </h2>
        <ul className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <li key={post.slug}>
              <PostCard post={post} headingLevel="h3" />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
