import Link from 'next/link';
import GeneratorApp from '@/components/GeneratorApp';
import FaqList from '@/components/FaqList';
import ToolGrid from '@/components/ToolGrid';
import ToolArticle from '@/components/ToolArticle';
import ContactForm from '@/components/ContactForm';
import TocScrollSpy from '@/components/TocScrollSpy';
import { TOOLS, getToolByDir } from '@/content/tools';
import { LEGAL_PAGES } from '@/content/legal';
import { getBlogByToolId } from '@/content/blogs';
import { getArticle } from '@/content/articles';
import JsonLd from '@/components/JsonLd';
import { abs, breadcrumb, stripTags, ORGANIZATION } from '@/lib/structured-data';

// Tools with an optional encrypted upload.
const UPLOAD_TOOLS = new Set(['image', 'video', 'file']);

const inlineLink =
  'font-semibold text-brand-800 underline hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200';

const LEGAL_BY_FILE = Object.fromEntries(LEGAL_PAGES.map((p) => [p.file, p]));

// Only the pages listed below exist; any other address is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...TOOLS.map((t) => ({ segment: t.dir })),
    ...LEGAL_PAGES.map((p) => ({ segment: p.file })),
  ];
}

export async function generateMetadata({ params }) {
  const { segment } = await params;
  const tool = getToolByDir(segment);
  if (tool) {
    return {
      title: { absolute: tool.title },
      description: tool.description,
      alternates: { canonical: `/${tool.dir}/` },
    };
  }
  const legal = LEGAL_BY_FILE[segment];
  if (legal) {
    return {
      title: { absolute: legal.title },
      description: legal.description,
      alternates: { canonical: `/${legal.file}` },
    };
  }
  return {};
}

export default async function SegmentPage({ params }) {
  const { segment } = await params;
  const tool = getToolByDir(segment);
  if (tool) return <ToolPageView tool={tool} />;
  const legal = LEGAL_BY_FILE[segment];
  if (legal) return <LegalPageView page={legal} />;

  return (
    <div className="site-container py-16">
      <h1 className="section-title">Page not found</h1>
      <Link className="btn-primary mt-6 inline-flex" href="/">
        Back home
      </Link>
    </div>
  );
}

function ToolPageView({ tool }) {
  const blog = getBlogByToolId(tool.id);
  const article = getArticle(tool.id);
  const url = abs(`/${tool.dir}/`);

  return (
    <>
      <JsonLd
        data={[
          {
            '@type': 'WebPage',
            '@id': url,
            url,
            name: tool.h1,
            description: tool.description,
            isPartOf: { '@id': abs('/#website') },
            dateModified: tool.updated,
          },
          breadcrumb([{ name: tool.h1, path: `/${tool.dir}/` }]),
          {
            '@type': 'WebApplication',
            name: tool.h1,
            url,
            description: tool.description,
            applicationCategory: 'UtilitiesApplication',
            operatingSystem: 'Any (runs in a web browser)',
            browserRequirements: 'Requires JavaScript',
            isAccessibleForFree: true,
            offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
            publisher: ORGANIZATION,
          },
        ]}
      />
      <section className="site-container pt-8 sm:pt-12">
        <nav className="text-sm text-ink-500" aria-label="Breadcrumb">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link className="hover:text-brand-700" href="/">
                Home
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-ink-800">{tool.h1}</li>
          </ol>
        </nav>
        <div className="mt-6 max-w-3xl animate-rise-in">
          <h1 className="text-2xl font-bold tracking-tight text-ink-950 dark:text-white sm:text-3xl">{tool.h1}</h1>
          <p className="mt-2 max-w-2xl text-sm text-ink-600 dark:text-ink-300 sm:text-base">{tool.intro}</p>
          {blog ? (
            <p className="mt-4 text-sm text-ink-600 dark:text-ink-300">
              <Link className="font-semibold text-brand-800 underline hover:text-brand-700 dark:text-brand-300 dark:hover:text-brand-200" href={`/blogs/${blog.slug}/`}>
                Read the blog: {blog.heading}
              </Link>
            </p>
          ) : null}
        </div>
      </section>

      <GeneratorApp key={tool.id} initialType={tool.id} lockType showTypeSelect />

      <section className="site-container grid gap-10 py-12 lg:grid-cols-2">
        <div className="panel p-6">
          <h2 className="section-title">How to use</h2>
          <ol className="mt-4 list-decimal space-y-2 pl-5 text-ink-700 dark:text-ink-300">
            {tool.instructions.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="panel p-6">
          <h2 className="section-title">Privacy and Data Handling</h2>
          {UPLOAD_TOOLS.has(tool.id) ? (
            <>
              <div className="mt-4 space-y-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm leading-relaxed text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
                <p>
                  <strong>Important:</strong> Only upload files that you own or have permission to share. Anyone who
                  obtains the complete sharing link or QR code may be able to access the uploaded file. Do not upload
                  confidential, unlawful, harmful, or copyright-infringing content.
                </p>
                <p>
                  Uploaded files currently have no scheduled expiration, but continued availability cannot be
                  guaranteed. Keep a separate backup of important files.
                </p>
              </div>
              <p className="mt-4 leading-relaxed text-ink-600 dark:text-ink-300">
                Uploaded files are encrypted in your browser before storage, and the decryption key stays inside the
                QR link, so GenerateQRFast cannot read them. You can also paste your own link instead (YouTube, Google
                Drive, Dropbox, or your website).
              </p>
              <p className="mt-4 text-sm leading-relaxed text-ink-600 dark:text-ink-300">
                Read our{' '}
                <Link className={inlineLink} href="/privacy-policy.html">
                  Privacy Policy
                </Link>{' '}
                and{' '}
                <Link className={inlineLink} href="/terms.html">
                  Terms and Conditions
                </Link>
                . To report content or request removal of an uploaded file,{' '}
                <Link className={inlineLink} href="/contact.html">
                  contact us
                </Link>
                .
              </p>
            </>
          ) : (
            <div className="mt-4 space-y-3 leading-relaxed text-ink-600 dark:text-ink-300">
              <p>
                Standard QR codes are generated directly in your browser. Information entered into supported URL, text,
                Wi-Fi, contact, email, SMS, and phone number generators is processed locally for QR code creation.
              </p>
              <p>
                Optional image, video, and file uploads use a separate encrypted hosting process, as described in our{' '}
                <Link className={inlineLink} href="/privacy-policy.html">
                  Privacy Policy
                </Link>
                .
              </p>
              <p>
                A QR code is not an access-control mechanism. Anyone who can scan or decode a QR code may be able to view
                the information it contains. Avoid sharing confidential information through publicly accessible QR
                codes.
              </p>
            </div>
          )}
          {blog ? (
            <p className="mt-4">
              <Link className="btn-secondary text-xs" href={`/blogs/${blog.slug}/`}>
                Related blog post
              </Link>
            </p>
          ) : null}
        </div>
      </section>

      {article ? <ToolArticle sections={article} /> : null}

      <section className="site-container pb-16">
        <h2 className="section-title">Frequently asked questions</h2>
        <div className="mt-6">
          <FaqList items={tool.faqs} />
        </div>
        <div className="mt-10">
          <h2 className="text-lg font-semibold text-ink-950 dark:text-white">Related tools</h2>
          <div className="mt-4">
            <ToolGrid />
          </div>
        </div>
      </section>
    </>
  );
}

/** Section links for the sidebar, read from the page's <h2 id="..."> headings. */
function legalToc(html) {
  return [...html.matchAll(/<h2 id="([^"]+)">(.*?)<\/h2>/g)].map((m) => ({
    id: m[1],
    label: m[2].replace(/<[^>]+>/g, ''),
  }));
}

function LegalPageView({ page }) {
  const toc = legalToc(page.content);
  const showToc = toc.length >= 4;
  const isContact = page.file === 'contact.html';
  const isFaq = page.file === 'faq.html';
  const faqs = isFaq
    ? [...page.content.matchAll(/<summary>([\s\S]*?)<\/summary><div>([\s\S]*?)<\/div><\/details>/g)].map((m) => ({
        '@type': 'Question',
        name: stripTags(m[1]),
        acceptedAnswer: { '@type': 'Answer', text: stripTags(m[2]) },
      }))
    : [];

  return (
    <>
      <JsonLd
        data={[
          breadcrumb([{ name: page.heading, path: `/${page.file}` }]),
          ...(faqs.length ? [{ '@type': 'FAQPage', mainEntity: faqs }] : []),
        ]}
      />
      <header className="blog-hero">
        <div className="site-container py-10 sm:py-12">
          <nav className="text-sm text-ink-500 dark:text-ink-400" aria-label="Breadcrumb">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link className="hover:text-brand-700 dark:hover:text-brand-300" href="/">
                  Home
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>{page.heading}</li>
            </ol>
          </nav>
          <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-ink-950 dark:text-white sm:text-4xl">
            {page.heading}
          </h1>
          {page.description ? (
            <p className="mt-3 max-w-3xl text-base leading-relaxed text-ink-600 dark:text-ink-300 sm:text-lg">
              {page.description}
            </p>
          ) : null}
          {page.updated ? (
            <p className="mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-medium text-ink-600 dark:text-ink-300" style={{ borderColor: 'var(--border)', background: 'var(--surface-soft)' }}>
              Last updated: {page.updated}
            </p>
          ) : null}
        </div>
      </header>

      <div className="site-container pb-16 pt-10">
        <div className={showToc ? 'grid gap-8 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-10' : ''}>
          {showToc ? (
            <aside className="hidden lg:block">
              <nav aria-label="On this page" className="panel sticky top-24 max-h-[calc(100vh-8rem)] overflow-y-auto p-4">
                <TocScrollSpy />
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500 dark:text-ink-400">On this page</p>
                <ol className="mt-3 space-y-0.5">
                  {toc.map((t) => (
                    <li key={t.id}>
                      <a
                        href={`#${t.id}`}
                        className="toc-link block rounded-md px-2 py-1.5 text-sm text-ink-600 transition hover:bg-brand-50 hover:text-brand-800 dark:text-ink-300 dark:hover:bg-brand-950/50 dark:hover:text-brand-200"
                      >
                        {t.label}
                      </a>
                    </li>
                  ))}
                </ol>
              </nav>
            </aside>
          ) : null}

          <div className="min-w-0 space-y-6">
            {isContact ? <ContactForm /> : null}
            <article className="panel p-6 sm:p-10">
              <div className="legal-prose" dangerouslySetInnerHTML={{ __html: page.content }} />
            </article>
          </div>
        </div>
      </div>
    </>
  );
}
