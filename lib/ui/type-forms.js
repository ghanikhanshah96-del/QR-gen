import { setText } from '../utils/escape.js';
import { LIMITS } from '../config.js';
import {
  COUNTRIES,
  DEFAULT_COUNTRY,
  flagEmoji,
  getSortedCountries,
} from '../data/countries.js';
import {
  validateMediaFile,
  uploadMediaForQr,
  MEDIA_HOST,
  UPLOAD_NOTICE_TITLE,
  UPLOAD_PRIVACY_NOTICE,
  UPLOAD_CONTENT_NOTICE,
  UPLOAD_AVAILABILITY_NOTICE,
} from '../storage/media-upload.js';

function fieldWrap() {
  const div = document.createElement('div');
  div.className = 'space-y-1.5';
  return div;
}

function label(forId, text) {
  const el = document.createElement('label');
  el.className = 'field-label';
  el.htmlFor = forId;
  el.textContent = text;
  return el;
}

/** Amber notice shown above upload buttons: the QR link is what grants access. */
function uploadNotice() {
  const box = document.createElement('div');
  box.className =
    'space-y-1.5 rounded-lg border border-amber-300 bg-amber-50 px-3 py-2 text-xs leading-relaxed text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200';
  box.setAttribute('role', 'note');

  const title = document.createElement('p');
  const strong = document.createElement('strong');
  strong.textContent = UPLOAD_NOTICE_TITLE;
  title.append(strong);

  const para = (text) => {
    const p = document.createElement('p');
    p.textContent = text;
    return p;
  };

  const links = document.createElement('p');
  const linkTo = (href, text) => {
    const a = document.createElement('a');
    a.href = href;
    a.textContent = text;
    a.className = 'font-semibold underline';
    return a;
  };
  links.append(
    linkTo('/privacy-policy.html', 'Privacy Policy'),
    ' · ',
    linkTo('/terms.html', 'Terms and Conditions'),
    ' · ',
    linkTo('/contact.html', 'Report or Request File Removal')
  );

  box.append(
    title,
    para(UPLOAD_PRIVACY_NOTICE),
    para(UPLOAD_CONTENT_NOTICE),
    para(UPLOAD_AVAILABILITY_NOTICE),
    links
  );
  return box;
}

/**
 * Country picker + local number (digits only), shared by WhatsApp, SMS and Phone.
 * Stores countryIso, countryCode (dial digits) and phone (local digits) on the fields.
 */
function countryPhoneRow(f, onPatch, { idPrefix }) {
  const countries = getSortedCountries();
  const selectedIso = f.countryIso || DEFAULT_COUNTRY.iso2;
  const selected =
    COUNTRIES.find((c) => c.iso2 === selectedIso) ||
    COUNTRIES.find((c) => c.dial === String(f.countryCode || '').replace(/\D/g, '')) ||
    DEFAULT_COUNTRY;

  const row = document.createElement('div');
  row.className = 'grid gap-3 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]';

  const code = fieldWrap();
  const dialHint = hint(`${flagEmoji(selected.iso2)} Dialing code +${selected.dial}`);
  code.append(
    label(`${idPrefix}-cc`, 'Country'),
    select({
      id: `${idPrefix}-cc`,
      value: selected.iso2,
      options: countries.map((c) => ({
        id: c.iso2,
        label: `${flagEmoji(c.iso2)} ${c.name} (+${c.dial})`,
      })),
      onInput: (iso) => {
        const c = COUNTRIES.find((x) => x.iso2 === iso) || DEFAULT_COUNTRY;
        setText(dialHint, `${flagEmoji(c.iso2)} Dialing code +${c.dial}`);
        onPatch({ countryIso: c.iso2, countryCode: c.dial });
      },
    }),
    dialHint
  );

  const phone = fieldWrap();
  phone.append(
    label(`${idPrefix}-phone`, 'Phone number'),
    input({
      id: `${idPrefix}-phone`,
      type: 'tel',
      value: f.phone || '',
      placeholder: '5551234567',
      inputmode: 'numeric',
      autocomplete: 'tel-national',
      maxLength: 15,
      onInput: (v) => {
        const digits = String(v).replace(/\D/g, '').slice(0, 15);
        const el = document.getElementById(`${idPrefix}-phone`);
        if (el && el.value !== digits) el.value = digits;
        onPatch({ phone: digits });
      },
    }),
    hint('Numbers only without country code or leading 0.')
  );

  row.append(code, phone);
  return row;
}

function hint(text) {
  const p = document.createElement('p');
  p.className = 'field-hint';
  p.textContent = text;
  return p;
}

function input(opts) {
  const el = document.createElement(opts.multiline ? 'textarea' : 'input');
  if (!opts.multiline) el.type = opts.type || 'text';
  else el.rows = opts.rows || 4;
  el.id = opts.id;
  el.name = opts.name || opts.id;
  el.className = 'field-input';
  if (opts.placeholder) el.placeholder = opts.placeholder;
  if (opts.autocomplete) el.autocomplete = opts.autocomplete;
  if (opts.inputmode) el.inputMode = opts.inputmode;
  if (opts.maxLength != null) el.maxLength = opts.maxLength;
  if (opts.value != null) el.value = opts.value;
  if (opts.multiline) el.classList.add('min-h-[96px]', 'py-3');
  el.addEventListener('input', () => opts.onInput?.(el.value));
  return el;
}

function select(opts) {
  const el = document.createElement('select');
  el.id = opts.id;
  el.name = opts.name || opts.id;
  el.className = 'field-input';
  opts.options.forEach((o) => {
    const opt = document.createElement('option');
    opt.value = o.id;
    opt.textContent = o.label;
    el.appendChild(opt);
  });
  if (opts.value) el.value = opts.value;
  el.addEventListener('change', () => opts.onInput?.(el.value));
  return el;
}

function checkbox(opts) {
  const wrap = document.createElement('label');
  wrap.className = 'flex items-center gap-2 text-sm text-ink-800 min-h-[44px]';
  const el = document.createElement('input');
  el.type = 'checkbox';
  el.id = opts.id;
  el.checked = Boolean(opts.value);
  el.className = 'size-4 rounded border-ink-300 text-brand-700 focus:ring-brand-500';
  el.addEventListener('change', () => opts.onInput?.(el.checked));
  wrap.append(el, document.createTextNode(opts.label));
  return wrap;
}

/**
 * Render type-specific form fields into a container.
 */
export function renderTypeFields(container, type, fields, onPatch) {
  container.replaceChildren();
  const f = fields || {};

  const add = (nodes) => {
    nodes.forEach((n) => container.appendChild(n));
  };

  if (type === 'url') {
    const w = fieldWrap();
    w.append(
      label('field-url', 'Website URL'),
      input({
        id: 'field-url',
        value: f.url || '',
        placeholder: 'https://example.com',
        autocomplete: 'url',
        onInput: (v) => onPatch({ url: v }),
      }),
      hint('We’ll add https:// if you leave the protocol out.')
    );
    add([w]);
    return;
  }

  if (type === 'text') {
    const max = LIMITS.maxTextLength;
    const w = fieldWrap();
    w.append(
      label('field-text', 'Text'),
      input({
        id: 'field-text',
        multiline: true,
        value: f.text || '',
        placeholder: 'Type any message to encode…',
        maxLength: max,
        onInput: (v) => onPatch({ text: v.slice(0, max) }),
      }),
      hint(`Max ${max} characters — longer text makes the QR denser and harder to scan.`)
    );
    add([w]);
    return;
  }

  if (type === 'wifi') {
    const ssid = fieldWrap();
    ssid.append(
      label('field-ssid', 'Network name (SSID)'),
      input({
        id: 'field-ssid',
        value: f.ssid || '',
        placeholder: 'Cafe_Guest',
        autocomplete: 'off',
        onInput: (v) => onPatch({ ssid: v }),
      })
    );
    const security = fieldWrap();
    security.append(
      label('field-security', 'Security'),
      select({
        id: 'field-security',
        value: f.security || 'WPA',
        options: [
          { id: 'WPA', label: 'WPA / WPA2 / WPA3' },
          { id: 'WEP', label: 'WEP' },
          { id: 'nopass', label: 'None' },
        ],
        onInput: (v) => onPatch({ security: v }),
      })
    );
    const password = fieldWrap();
    password.append(
      label('field-password', 'Password'),
      input({
        id: 'field-password',
        type: 'password',
        value: f.password || '',
        autocomplete: 'off',
        placeholder: 'Network password',
        onInput: (v) => onPatch({ password: v }),
      }),
      hint('Password stays in your browser and inside the QR payload — never uploaded to us.')
    );
    const hidden = checkbox({
      id: 'field-hidden',
      label: 'Hidden network',
      value: f.hidden,
      onInput: (v) => onPatch({ hidden: v }),
    });
    add([ssid, security, password, hidden]);
    return;
  }

  if (type === 'whatsapp') {
    const row = countryPhoneRow(f, onPatch, { idPrefix: 'field' });

    const msg = fieldWrap();
    msg.append(
      label('field-message', 'Prefill message (optional)'),
      input({
        id: 'field-message',
        multiline: true,
        rows: 3,
        value: f.message || '',
        maxLength: 500,
        placeholder: 'Hi! I scanned your QR code…',
        onInput: (v) => onPatch({ message: String(v).slice(0, 500) }),
      }),
      hint('Optional message that opens ready to send in WhatsApp.')
    );
    add([row, msg]);
    return;
  }

  if (type === 'google-review') {
    const w = fieldWrap();
    w.append(
      label('field-review', 'Google review / Place URL'),
      input({
        id: 'field-review',
        value: f.reviewUrl || '',
        placeholder: 'https://g.page/r/… or Google Maps link',
        onInput: (v) => onPatch({ reviewUrl: v }),
      }),
      hint('In Google Business Profile, open Share → review link, then paste it here.')
    );
    add([w]);
    return;
  }

  if (type === 'vcard') {
    const grid = document.createElement('div');
    grid.className = 'grid gap-3 sm:grid-cols-2';
    const fieldsSpec = [
      ['firstName', 'First name', 'Jane'],
      ['lastName', 'Last name', 'Doe'],
      ['organization', 'Organization', 'Acme Inc.'],
      ['title', 'Job title', 'Founder'],
      ['phone', 'Phone', '+1 555 0100'],
      ['email', 'Email', 'jane@example.com'],
      ['website', 'Website', 'https://example.com'],
      ['street', 'Street', '123 Main St'],
      ['city', 'City', 'Austin'],
      ['region', 'State / Region', 'TX'],
      ['postal', 'Postal code', '78701'],
      ['country', 'Country', 'USA'],
    ];
    fieldsSpec.forEach(([key, lab, ph]) => {
      const w = fieldWrap();
      w.append(
        label(`field-${key}`, lab),
        input({
          id: `field-${key}`,
          value: f[key] || '',
          placeholder: ph,
          onInput: (v) => onPatch({ [key]: v }),
        })
      );
      grid.appendChild(w);
    });
    const note = fieldWrap();
    note.append(
      label('field-note', 'Note'),
      input({
        id: 'field-note',
        multiline: true,
        rows: 2,
        value: f.note || '',
        onInput: (v) => onPatch({ note: v }),
      })
    );
    add([grid, note]);
    return;
  }

  if (type === 'email') {
    add([
      (() => {
        const w = fieldWrap();
        w.append(
          label('field-email', 'Email'),
          input({
            id: 'field-email',
            type: 'email',
            value: f.email || '',
            placeholder: 'hello@example.com',
            onInput: (v) => onPatch({ email: v }),
          })
        );
        return w;
      })(),
      (() => {
        const w = fieldWrap();
        w.append(
          label('field-subject', 'Subject (optional)'),
          input({
            id: 'field-subject',
            value: f.subject || '',
            onInput: (v) => onPatch({ subject: v }),
          })
        );
        return w;
      })(),
      (() => {
        const w = fieldWrap();
        w.append(
          label('field-body', 'Message (optional)'),
          input({
            id: 'field-body',
            multiline: true,
            value: f.body || '',
            onInput: (v) => onPatch({ body: v }),
          })
        );
        return w;
      })(),
    ]);
    return;
  }

  if (type === 'sms') {
    add([
      countryPhoneRow(f, onPatch, { idPrefix: 'field-sms' }),
      (() => {
        const w = fieldWrap();
        w.append(
          label('field-sms-message', 'Message (optional)'),
          input({
            id: 'field-sms-message',
            multiline: true,
            value: f.message || '',
            onInput: (v) => onPatch({ message: v }),
          })
        );
        return w;
      })(),
    ]);
    return;
  }

  if (type === 'phone') {
    add([countryPhoneRow(f, onPatch, { idPrefix: 'field-tel' })]);
    return;
  }

  if (type === 'image') {
    const status = document.createElement('p');
    status.id = 'field-image-status';
    status.className = 'field-hint';
    status.textContent = f.imageUrl
      ? `Link ready${f.mediaHosted ? ` (via ${f.mediaProvider || MEDIA_HOST.name})` : ''}.`
      : 'Upload an image (encrypted in your browser) or paste your own image link below.';

    const preview = document.createElement('img');
    preview.id = 'field-image-preview';
    preview.alt = 'Selected image preview';
    preview.className = 'mt-2 max-h-32 rounded-xl border border-ink-200 bg-white object-contain';
    preview.hidden = !f.imagePreviewUrl;
    if (f.imagePreviewUrl) preview.src = f.imagePreviewUrl;

    const uploadWrap = fieldWrap();
    const fileInput = document.createElement('input');
    fileInput.id = 'field-image-file';
    fileInput.type = 'file';
    fileInput.accept = 'image/png,image/jpeg,image/webp,image/gif,image/svg+xml';
    fileInput.className =
      'block w-full text-sm text-ink-700 file:mr-3 file:rounded-xl file:border-0 file:bg-ink-950 file:px-3 file:py-2.5 file:text-sm file:font-semibold file:text-white';

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;

      const check = validateMediaFile(file, 'image');
      if (!check.ok) {
        status.className = 'field-error';
        status.textContent = check.error;
        fileInput.value = '';
        return;
      }

      const localPreview = URL.createObjectURL(file);
      preview.src = localPreview;
      preview.hidden = false;
      status.className = 'field-hint';
      status.textContent = 'Encrypting and uploading…';

      try {
        const hosted = await uploadMediaForQr(file, 'image');
        onPatch({
          imageUrl: hosted.url,
          imagePreviewUrl: localPreview,
          imageFileName: hosted.fileName,
          mediaHosted: true,
          mediaProvider: hosted.provider,
        });
        const urlInput = document.getElementById('field-image-url');
        if (urlInput) urlInput.value = hosted.url;
        status.className = 'field-hint';
        status.textContent = 'Uploaded and encrypted. Keep a backup of the original file.';
      } catch (err) {
        status.className = 'field-error';
        status.textContent = err.message || 'Upload failed.';
        onPatch({
          imageUrl: '',
          imagePreviewUrl: localPreview,
          imageFileName: file.name,
          mediaHosted: false,
          mediaProvider: '',
        });
      }
    });

    uploadWrap.append(
      label('field-image-file', 'Upload image'),
      uploadNotice(),
      hint('Max size: 15 MB (PNG, JPG, WebP, GIF, SVG).'),
      fileInput,
      status,
      preview
    );

    const or = document.createElement('p');
    or.className = 'text-center text-xs font-semibold uppercase tracking-[0.14em] text-ink-400';
    or.textContent = 'or paste your own link';

    const urlWrap = fieldWrap();
    urlWrap.append(
      label('field-image-url', 'Image URL'),
      input({
        id: 'field-image-url',
        value: f.imageUrl || '',
        placeholder: 'https://example.com/photo.jpg',
        autocomplete: 'url',
        onInput: (v) => {
          onPatch({
            imageUrl: v,
            mediaHosted: false,
            mediaProvider: '',
            imageFileName: '',
          });
          status.className = 'field-hint';
          status.textContent = v.trim()
            ? 'Using your pasted URL. A link you control is best for long-term printing.'
            : 'Upload an image (encrypted in your browser) or paste your own image link below.';
        },
      }),
      hint('For long-term printed QR codes, use an image link that you control and maintain.')
    );

    add([uploadWrap, or, urlWrap]);
    return;
  }

  if (type === 'video') {
    const status = document.createElement('p');
    status.id = 'field-video-status';
    status.className = 'field-hint';
    status.textContent = f.videoUrl
      ? `Link ready${f.mediaHosted ? ` (via ${f.mediaProvider || MEDIA_HOST.name})` : ''}.`
      : 'Upload a video (encrypted in your browser) or paste your own video link below.';

    const uploadWrap = fieldWrap();
    const fileInput = document.createElement('input');
    fileInput.id = 'field-video-file';
    fileInput.type = 'file';
    fileInput.accept = 'video/mp4,video/webm,video/quicktime,video/*';
    fileInput.className =
      'block w-full text-sm text-ink-700 file:mr-3 file:rounded-xl file:border-0 file:bg-ink-950 file:px-3 file:py-2.5 file:text-sm file:font-semibold file:text-white';

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;

      const check = validateMediaFile(file, 'video');
      if (!check.ok) {
        status.className = 'field-error';
        status.textContent = check.error;
        fileInput.value = '';
        return;
      }

      status.className = 'field-hint';
      status.textContent = 'Uploading video to create a public link…';

      try {
        const hosted = await uploadMediaForQr(file, 'video');
        onPatch({
          videoUrl: hosted.url,
          videoFileName: hosted.fileName,
          mediaHosted: true,
          mediaProvider: hosted.provider,
        });
        const urlInput = document.getElementById('field-video-url');
        if (urlInput) urlInput.value = hosted.url;
        status.className = 'field-hint';
        status.textContent = 'Uploaded and encrypted. Keep a backup of the original file.';
      } catch (err) {
        status.className = 'field-error';
        status.textContent = err.message || 'Upload failed.';
        onPatch({
          videoFileName: file.name,
          mediaHosted: false,
        });
      }
    });

    uploadWrap.append(
      label('field-video-file', 'Upload video'),
      uploadNotice(),
      hint('Max size: 50 MB (MP4, WebM, MOV).'),
      fileInput,
      status
    );

    const or = document.createElement('p');
    or.className = 'text-center text-xs font-semibold uppercase tracking-[0.14em] text-ink-400';
    or.textContent = 'or paste a YouTube / Vimeo / Drive link';

    const urlWrap = fieldWrap();
    urlWrap.append(
      label('field-video-url', 'Video URL'),
      input({
        id: 'field-video-url',
        value: f.videoUrl || '',
        placeholder: 'https://www.youtube.com/watch?v=…',
        autocomplete: 'url',
        onInput: (v) => {
          onPatch({
            videoUrl: v,
            mediaHosted: false,
            mediaProvider: '',
          });
          status.className = 'field-hint';
          status.textContent = v.trim()
            ? 'Using your pasted video URL.'
            : 'Upload a video (encrypted in your browser) or paste your own video link below.';
        },
      })
    );

    add([uploadWrap, or, urlWrap]);
    return;
  }

  if (type === 'file') {
    const status = document.createElement('p');
    status.id = 'field-file-status';
    status.className = 'field-hint';
    status.textContent = f.fileUrl
      ? `Link ready${f.mediaHosted ? ` (via ${f.mediaProvider || MEDIA_HOST.name})` : ''}.`
      : 'Upload a file (encrypted in your browser) or paste your own file link below.';

    const nameHint = document.createElement('p');
    nameHint.id = 'field-file-name';
    nameHint.className = 'field-hint';
    nameHint.hidden = !f.fileName;
    if (f.fileName) nameHint.textContent = `Selected: ${f.fileName}`;

    const uploadWrap = fieldWrap();
    const fileInput = document.createElement('input');
    fileInput.id = 'field-file-upload';
    fileInput.type = 'file';
    fileInput.accept =
      '.pdf,.doc,.docx,.txt,.csv,.rtf,.xls,.xlsx,.ppt,.pptx,.odt,.json,.xml,.zip,application/pdf,text/plain,application/zip,application/x-zip-compressed';
    fileInput.className =
      'block w-full text-sm text-ink-700 file:mr-3 file:rounded-xl file:border-0 file:bg-ink-950 file:px-3 file:py-2.5 file:text-sm file:font-semibold file:text-white';

    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;

      const check = validateMediaFile(file, 'file');
      if (!check.ok) {
        status.className = 'field-error';
        status.textContent = check.error;
        fileInput.value = '';
        return;
      }

      nameHint.textContent = `Selected: ${file.name}`;
      nameHint.hidden = false;
      status.className = 'field-hint';
      status.textContent = 'Uploading file to create a public link…';

      try {
        const hosted = await uploadMediaForQr(file, 'file');
        onPatch({
          fileUrl: hosted.url,
          fileName: hosted.fileName,
          mediaHosted: true,
          mediaProvider: hosted.provider,
        });
        const urlInput = document.getElementById('field-file-url');
        if (urlInput) urlInput.value = hosted.url;
        status.className = 'field-hint';
        status.textContent = 'Uploaded and encrypted. Keep a backup of the original file.';
      } catch (err) {
        status.className = 'field-error';
        status.textContent = err.message || 'Upload failed.';
        onPatch({
          fileName: file.name,
          mediaHosted: false,
        });
      }
    });

    uploadWrap.append(
      label('field-file-upload', 'Upload file'),
      uploadNotice(),
      hint('Max size: 25 MB (PDF, DOC, DOCX, TXT, CSV, RTF, XLS, PPT, ZIP, and similar).'),
      fileInput,
      status,
      nameHint
    );

    const or = document.createElement('p');
    or.className = 'text-center text-xs font-semibold uppercase tracking-[0.14em] text-ink-400';
    or.textContent = 'or paste your own link';

    const urlWrap = fieldWrap();
    urlWrap.append(
      label('field-file-url', 'File URL'),
      input({
        id: 'field-file-url',
        value: f.fileUrl || '',
        placeholder: 'https://example.com/document.pdf',
        autocomplete: 'url',
        onInput: (v) => {
          onPatch({
            fileUrl: v,
            mediaHosted: false,
            mediaProvider: '',
            fileName: '',
          });
          nameHint.hidden = true;
          status.className = 'field-hint';
          status.textContent = v.trim()
            ? 'Using your pasted file URL.'
            : 'Upload a file (encrypted in your browser) or paste your own file link below.';
        },
      }),
      hint('For long-term printed QR codes, use a file link that you control and maintain, and check its sharing permissions.')
    );

    add([uploadWrap, or, urlWrap]);
    return;
  }

  setText(container, 'Unsupported type.');
}
