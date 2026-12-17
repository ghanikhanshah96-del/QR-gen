/**
 * Blog authors. Every post uses DEFAULT_AUTHOR unless it sets `author: '<slug>'` in content/blogs.js.
 * Author pages live at /authors/<slug>/.
 *
 * To add a real person later: add an entry here (name, role, bio, optional image path in /public)
 * and set `author` on their posts. Only publish details that are true.
 */
export const AUTHORS = [
  {
    slug: 'generateqrfast-editorial-team',
    name: 'GenerateQRFast Editorial Team',
    initials: 'GQ',
    role: 'Publisher of GenerateQRFast',
    image: null,
    bio: [
      'The GenerateQRFast Editorial Team writes and maintains the tutorials, guides, and troubleshooting articles published on GenerateQRFast.',
      'Our articles explain how to create, scan, share, print, and maintain QR codes, with a focus on practical steps, privacy, and security. Instructions are checked against the GenerateQRFast tools they describe, and important limitations are stated clearly.',
      'We review articles when tools, devices, or third-party platforms change, and update the displayed date when an article is revised substantially.',
    ],
    expertise: [
      'QR code creation and customization',
      'Wi-Fi, WhatsApp, and contact QR codes',
      'QR code privacy and security',
      'Printing and scanning best practices',
      'Troubleshooting unreadable QR codes',
    ],
    email: 'hello@generateqrfast.com',
  },
];

export const DEFAULT_AUTHOR = AUTHORS[0].slug;

export function getAuthor(slug) {
  return AUTHORS.find((a) => a.slug === slug) ?? null;
}

export const authorHref = (author) => `/authors/${author.slug}/`;
