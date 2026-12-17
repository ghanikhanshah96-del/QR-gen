import Link from 'next/link';
import { GUIDES } from '@/content/guides';
import JsonLd from '@/components/JsonLd';
import { abs, breadcrumb, ORGANIZATION } from '@/lib/structured-data';

// Only the pages listed below exist; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return GUIDES.map((g) => ({ slug: g.dir }));
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.dir === slug);
  if (!guide) return {};
  return {
    title: { absolute: guide.title },
    description: guide.description,
    alternates: { canonical: `/guides/${guide.dir}/` },
  };
}

export default async function GuidePage({ params }) {
  const { slug } = await params;
  const guide = GUIDES.find((g) => g.dir === slug);
  if (!guide) {
    return (
      <div className="site-container py-16">
        <h1 className="section-title">Guide not found</h1>
        <Link className="btn-primary mt-6 inline-flex" href="/guides/">
          All guides
        </Link>
      </div>
    );
  }

  return (
    <div className="site-container py-10 sm:py-14">
      <JsonLd
        data={[
          {
            '@type': 'Article',
            headline: guide.heading,
            description: guide.description,
            url: abs(`/guides/${guide.dir}/`),
            mainEntityOfPage: abs(`/guides/${guide.dir}/`),
            dateModified: guide.updated,
            author: ORGANIZATION,
            publisher: ORGANIZATION,
          },
          breadcrumb([
            { name: 'Guides', path: '/guides/' },
            { name: guide.heading, path: `/guides/${guide.dir}/` },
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
            <Link className="hover:text-brand-700" href="/guides/">
              Guides
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li className="font-medium text-ink-800">{guide.heading}</li>
        </ol>
      </nav>
      {/* Full container width so text lines up with the navbar. */}
      <article className="mt-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink-950 dark:text-white sm:text-4xl">{guide.heading}</h1>
        <div
          className="mt-6 space-y-4 leading-relaxed text-ink-700 dark:text-ink-300 [&_a]:font-semibold [&_a]:text-brand-800 [&_a]:underline dark:[&_a]:text-brand-300 [&_h2]:pt-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-semibold [&_h2]:text-ink-950 dark:[&_h2]:text-white [&_h3]:pt-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:text-ink-950 dark:[&_h3]:text-white [&_strong]:text-ink-950 dark:[&_strong]:text-white [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:space-y-2 [&_ol]:pl-5 [&_code]:break-all [&_code]:rounded [&_code]:bg-ink-100 [&_code]:px-1 [&_code]:text-sm dark:[&_code]:bg-ink-800 [&_figure]:my-6 [&_figure_img]:h-auto [&_figure_img]:w-full [&_figure_img]:rounded-xl [&_figure_img]:border [&_figure_img]:border-ink-200 dark:[&_figure_img]:border-ink-700 [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-ink-500 [&_.guide-table]:overflow-x-auto [&_.guide-table]:rounded-lg [&_.guide-table]:border [&_.guide-table]:border-ink-200 dark:[&_.guide-table]:border-ink-700 [&_table]:w-full [&_table]:min-w-[28rem] [&_table]:text-left [&_table]:text-sm [&_th]:bg-ink-50 [&_th]:px-4 [&_th]:py-2.5 [&_th]:font-semibold [&_th]:text-ink-950 dark:[&_th]:bg-ink-800 dark:[&_th]:text-white [&_td]:border-t [&_td]:border-ink-200 [&_td]:px-4 [&_td]:py-2.5 [&_td]:align-top dark:[&_td]:border-ink-700 [&_.guide-related]:rounded-lg [&_.guide-related]:bg-brand-50 [&_.guide-related]:px-4 [&_.guide-related]:py-3 [&_.guide-related]:text-sm dark:[&_.guide-related]:bg-brand-950/50"
          dangerouslySetInnerHTML={{ __html: guide.content }}
        />
        <p className="mt-10">
          <Link className="btn-primary" href="/">
            Create a free QR code
          </Link>
        </p>
      </article>
    </div>
  );
}
