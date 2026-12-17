import Link from 'next/link';
import { PATHS } from '@/lib/config';
import { EXTRA_TOOLS } from '@/lib/constants';
import CookieSettingsButton from '@/components/CookieSettingsButton';

// Every tool page, so each one is reachable from every page of the site.
const TOOL_LINKS = [
  { href: '/url-qr-code/', label: 'URL' },
  { href: '/text-qr-code-generator/', label: 'Text' },
  { href: '/wifi-qr-code-generator/', label: 'WiFi' },
  { href: '/whatsapp-qr-code-generator/', label: 'WhatsApp' },
  { href: '/google-review-qr-code-generator/', label: 'Google Review' },
  { href: '/vcard-qr-code-generator/', label: 'vCard' },
  { href: '/email-qr-code-generator/', label: 'Email' },
  { href: '/sms-qr-code-generator/', label: 'SMS' },
  { href: '/qr-code-generator-phone-number/', label: 'Phone' },
  { href: '/image-to-qr-code/', label: 'Image' },
  { href: '/video-to-qr-code/', label: 'Video' },
  { href: '/file-qr-code/', label: 'File' },
  ...EXTRA_TOOLS.map((t) => ({ href: t.path, label: t.label })),
];

const RESOURCE_LINKS = [
  { href: PATHS.guides, label: 'Guides' },
  { href: PATHS.blogs, label: 'Blog' },
  { href: PATHS.faq, label: 'FAQ' },
];

const COMPANY_LINKS = [
  { href: PATHS.about, label: 'About Us' },
  { href: PATHS.contact, label: 'Contact Us' },
  { href: PATHS.accessibility, label: 'Accessibility Statement' },
];

const POLICY_LINKS = [
  { href: PATHS.privacy, label: 'Privacy Policy' },
  { href: PATHS.terms, label: 'Terms and Conditions' },
  { href: PATHS.disclaimer, label: 'Disclaimer' },
  { href: PATHS.editorial, label: 'Editorial Policy' },
];

const linkClass =
  'text-sm text-ink-600 transition duration-200 hover:text-brand-700 dark:text-ink-300 dark:hover:text-brand-300';

function FooterLink({ href, children }) {
  return (
    <Link href={href} className={linkClass}>
      {children}
    </Link>
  );
}

function FooterColumn({ title, items, grid = false, children }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.12em] text-ink-500 dark:text-ink-400">{title}</p>
      <ul className={grid ? 'mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5' : 'mt-4 space-y-2.5'}>
        {items.map((item) => (
          <li key={item.href}>
            <FooterLink href={item.href}>{item.label}</FooterLink>
          </li>
        ))}
        {children ? <li>{children}</li> : null}
      </ul>
    </div>
  );
}

export default function SiteFooter() {
  const year = new Date().getFullYear();

  return (
    <footer className="mt-10 border-t sm:mt-14" style={{ borderColor: 'var(--border)', background: 'var(--surface-strong)' }}>
      <div className="site-container py-10 sm:py-12">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_repeat(4,minmax(0,0.7fr))] lg:gap-8">
          <div className="max-w-sm space-y-4">
            <Link href="/" className="inline-flex items-center gap-2.5" aria-label="GenerateQRFast home">
              <span
                className="inline-flex size-9 items-center justify-center rounded-lg bg-brand-600 text-white"
                aria-hidden="true"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
                  <path
                    d="M4 4h6v6H4V4zm10 0h6v6h-6V4zM4 14h6v6H4v-6zm10 2h2v2h-2v-2zm4-2h2v6h-6v-2h4v-4zM14 14h2v2h-2v-2z"
                    fill="currentColor"
                  />
                </svg>
              </span>
              <span className="text-lg font-bold tracking-tight text-ink-950 dark:text-white">GenerateQRFast</span>
            </Link>
            <p className="text-sm leading-relaxed text-ink-600 dark:text-ink-300">
              Create free, customizable static QR codes for links, text, Wi-Fi, contact details, and more. Generate
              QR codes in your browser and download them for digital or printed use.
            </p>
            <Link href="/#generator-app" className="btn-primary inline-flex text-sm">
              Create a QR code
            </Link>
          </div>

          <FooterColumn title="QR Code Tools" items={TOOL_LINKS} grid />
          <FooterColumn title="Resources" items={RESOURCE_LINKS} />
          <FooterColumn title="Company" items={COMPANY_LINKS} />
          <FooterColumn title="Policies" items={POLICY_LINKS}>
            {/* Shown only once Google's consent tool (AdSense Privacy & messaging) has loaded. */}
            <CookieSettingsButton className={`${linkClass} text-left`} />
          </FooterColumn>
        </div>
      </div>

      <div className="border-t" style={{ borderColor: 'var(--border)', background: 'var(--surface-soft)' }}>
        <div className="site-container flex flex-col gap-2 py-4 text-xs text-ink-500 dark:text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} GenerateQRFast</p>
          <p className="max-w-2xl sm:text-right">
            Static QR codes have no built-in expiration date. Codes that link to online content or hosted files depend
            on the continued availability of their destinations.
          </p>
        </div>
      </div>
    </footer>
  );
}
