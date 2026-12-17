import Link from 'next/link';
import { GUIDES } from '@/content/guides';

export const metadata = {
  title: { absolute: 'QR Code Guides | GenerateQRFast' },
  description:
    'Practical GenerateQRFast guides on QR codes, printing, security, Wi‑Fi, Google reviews, and business use cases.',
  alternates: { canonical: '/guides/' },
};

export default function GuidesIndexPage() {
  return (
    <div className="site-container py-10 sm:py-14">
      <div className="max-w-3xl animate-rise-in">
        <p className="pill">Learn</p>
        <h1 className="mt-4 font-display text-3xl font-semibold text-ink-950 dark:text-white">
          Learn Everything About QR Codes
        </h1>
        <div className="mt-3 space-y-3 text-ink-600 dark:text-ink-300">
          <p>
            Explore practical guides covering QR code technology, security, printing, customization, and real-world
            applications. Whether you are creating your first QR code or preparing materials for a business, these
            resources explain how QR codes work and how to use them effectively.
          </p>
          <p>
            Learn how to choose between static and dynamic QR codes, prevent common scanning problems, understand file
            availability, and prepare reliable QR codes for digital and printed materials.
          </p>
        </div>
      </div>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {GUIDES.map((g, i) => (
          <li key={g.dir} className="animate-rise-in" style={{ animationDelay: `${Math.min(i, 8) * 40}ms` }}>
            <Link className="blog-card flex h-full flex-col gap-1.5" href={`/guides/${g.dir}/`}>
              <h2 className="font-semibold text-ink-900 dark:text-white">{g.heading}</h2>
              <p className="text-sm text-ink-600 dark:text-ink-300">{g.card}</p>
              <span className="mt-auto pt-1 text-sm font-semibold text-brand-800 dark:text-brand-300">
                Read guide →
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
