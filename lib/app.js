import { QR_TYPES, EXTRA_TOOLS } from './constants.js';
import { SITE } from './config.js';
import { createQrState } from './core/qr-state.js';
import { createQrRenderer } from './core/qr-renderer.js';
import { buildPayload } from './generators/index.js';
import { bindEditor } from './editor/editor.js';
import { exportPng, exportJpg, exportSvg } from './core/qr-export.js';
import { setRecentType, getRecentType } from './core/qr-storage.js';
import { createToast } from './ui/toast.js';
import { setText } from './utils/escape.js';
import { renderTypeFields } from './ui/type-forms.js';
import { trackEvent } from './privacy/analytics.js';

// QR types with an optional encrypted upload.
const UPLOAD_TYPES = new Set(['image', 'video', 'file']);

/**
 * Boot the main QR generator experience on a page.
 * @param {{ initialType?: string, lockType?: boolean }} options
 */
export function bootGenerator(options = {}) {
  const abort = new AbortController();
  const { signal } = abort;
  const toast = createToast();
  const typeSelect = document.getElementById('qr-type');
  const fieldsRoot = document.getElementById('qr-fields');
  const chipsHost = document.getElementById('qr-type-chips');
  const previewHost = document.getElementById('qr-preview-canvas');
  const statusEl = document.getElementById('qr-status');
  const warningEl = document.getElementById('qr-warning');
  const privacyEl = document.getElementById('qr-privacy-note');
  const deviceNoteEl = document.getElementById('qr-device-note');
  const presetsHost = document.querySelector('#qr-editor [data-presets]');

  const initialType =
    options.initialType ||
    document.body.dataset.qrType ||
    typeSelect?.value ||
    getRecentType() ||
    'url';

  const state = createQrState({ type: initialType });
  const renderer = createQrRenderer(previewHost);

  function refreshPayload() {
    const snap = state.get();
    const result = buildPayload(snap.type, snap.fields);
    state.setPayload(result.ok ? result.payload : '', {
      valid: Boolean(result.ok),
      error: result.error || null,
      empty: Boolean(result.empty),
      warning: result.warning || null,
      tip: result.tip || null,
    });
    // Once per type per page view, so typing does not send an event on every key press.
    if (result.ok) trackEvent('qr_generated', { qr_type: snap.type }, { once: true });
  }

  function updateStatus() {
    const snap = state.get();
    if (!statusEl) return;
    if (snap.status.empty) {
      setText(statusEl, 'Enter content to generate a live QR preview.');
      statusEl.className = 'text-sm text-ink-500';
    } else if (!snap.status.valid) {
      setText(statusEl, snap.status.error || 'Fix the highlighted fields.');
      statusEl.className = 'text-sm font-medium text-red-600';
    } else {
      setText(statusEl, 'Ready encoded in your browser.');
      statusEl.className = 'text-sm font-semibold text-brand-700';
    }
    if (warningEl) {
      const note = snap.status.warning || snap.status.tip || '';
      setText(warningEl, note);
      warningEl.hidden = !note;
      warningEl.className = snap.status.warning
        ? 'text-xs text-amber-700'
        : 'text-xs text-ink-500';
    }
  }

  function renderAll() {
    const snap = state.get();
    renderer.render(snap);
    updateStatus();
  }

  function mountFields() {
    if (!fieldsRoot) return;
    renderTypeFields(fieldsRoot, state.get().type, state.get().fields, (partial) => {
      state.patchFields(partial);
      refreshPayload();
    });
  }

  function syncChips(activeId) {
    if (!chipsHost) return;
    chipsHost.querySelectorAll('[data-qr-type]').forEach((btn) => {
      const on = btn.getAttribute('data-qr-type') === activeId;
      btn.setAttribute('aria-pressed', String(on));
    });
  }

  /**
   * Notes under the preview change with the QR type. Upload types must not promise permanence:
   * the bucket has no deletion rule (no scheduled expiry), but availability is not guaranteed.
   */
  function updateNotes(type) {
    const upload = UPLOAD_TYPES.has(type);
    if (deviceNoteEl) {
      setText(
        deviceNoteEl,
        upload
          ? 'QR codes are generated in your browser without an account. Optional file uploads are encrypted in your browser before being transferred to online storage.'
          : 'Create QR codes directly in your browser without an account.'
      );
    }
    if (privacyEl) {
      setText(
        privacyEl,
        upload
          ? 'Uploaded files currently have no scheduled expiration, but continued storage and accessibility cannot be guaranteed. Anyone with the complete sharing link or QR code may be able to access the uploaded file. Always keep a separate backup of important files.'
          : 'Standard QR generation does not require uploading your input information to our servers. Static QR codes have no built-in expiration date, but any linked online destination must remain available.'
      );
    }
  }

  function selectType(type, { resetFields = true } = {}) {
    if (!QR_TYPES[type]) return;
    if (typeSelect) typeSelect.value = type;
    state.setType(type);
    if (resetFields) state.setFields({});
    if (resetFields) trackEvent('qr_type_selected', { qr_type: type });
    setRecentType(type);
    syncChips(type);
    updateNotes(type);
    mountFields();
    refreshPayload();
  }

  if (typeSelect) {
    typeSelect.replaceChildren();
    Object.values(QR_TYPES).forEach((t) => {
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = t.label;
      typeSelect.appendChild(opt);
    });
    typeSelect.value = initialType;

    typeSelect.addEventListener(
      'change',
      () => {
        selectType(typeSelect.value);
      },
      { signal }
    );
  }

  if (chipsHost) {
    chipsHost.replaceChildren();
    Object.values(QR_TYPES).forEach((t) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'type-chip';
      btn.setAttribute('data-qr-type', t.id);
      btn.setAttribute('aria-pressed', String(t.id === initialType));
      btn.textContent = t.label;
      btn.addEventListener('click', () => selectType(t.id), { signal });
      chipsHost.appendChild(btn);
    });
    // Extra tools (e.g. QR Code Repair) sit with the types so users find them, but they are links
    // to their own pages, styled apart (icon + "New" tag) so they don't read as another QR type.
    EXTRA_TOOLS.forEach((tool) => {
      const a = document.createElement('a');
      a.href = tool.path;
      a.className = 'type-chip type-chip-tool';
      a.title = tool.description;
      a.innerHTML =
        '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">' +
        '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.2L4 16.8V20h3.2l5.3-5.3a4 4 0 0 0 5.2-5.4l-2.4 2.4-2.6-.6-.6-2.6 2.4-2.4z" ' +
        'stroke="currentColor" stroke-width="1.9" stroke-linejoin="round"/></svg>';
      a.append(document.createTextNode(tool.label));
      if (tool.badge) {
        const tag = document.createElement('span');
        tag.className = 'type-chip-badge';
        tag.textContent = tool.badge;
        a.append(tag);
      }
      chipsHost.appendChild(a);
    });
  }

  if (presetsHost) delete presetsHost.dataset.ready;

  const editor = bindEditor(state, {
    onChange: () => renderAll(),
  });

  const unsubscribe = state.subscribe((_snap, reason) => {
    if (reason === 'replace') {
      editor.syncFromState?.();
      if (typeSelect) {
        typeSelect.value = state.get().type;
        syncChips(state.get().type);
      }
      updateNotes(state.get().type);
      mountFields();
      refreshPayload();
    }
    renderAll();
  });

  mountFields();
  refreshPayload();
  renderAll();

  updateNotes(state.get().type);

  async function requireValid() {
    const snap = state.get();
    if (!snap.status.valid) {
      toast.show(snap.status.error || 'Complete the form first.', { tone: 'error' });
      return null;
    }
    renderer.renderNow(snap);
    return { snap, instance: renderer.getInstance() };
  }

  document.getElementById('download-png')?.addEventListener(
    'click',
    async () => {
      const ctx = await requireValid();
      if (!ctx) return;
      try {
        await exportPng(ctx.instance, ctx.snap);
        trackEvent('qr_downloaded', { qr_type: ctx.snap.type, file_format: 'png' });
        toast.show('PNG downloaded', { tone: 'success' });
      } catch (e) {
        toast.show(e.message || 'Download failed', { tone: 'error' });
      }
    },
    { signal }
  );

  document.getElementById('download-svg')?.addEventListener(
    'click',
    async () => {
      const ctx = await requireValid();
      if (!ctx) return;
      try {
        await exportSvg(ctx.instance, ctx.snap);
        trackEvent('qr_downloaded', { qr_type: ctx.snap.type, file_format: 'svg' });
        toast.show('SVG downloaded', { tone: 'success' });
      } catch (e) {
        toast.show(e.message || 'Download failed', { tone: 'error' });
      }
    },
    { signal }
  );

  document.getElementById('download-jpg')?.addEventListener(
    'click',
    async () => {
      const ctx = await requireValid();
      if (!ctx) return;
      try {
        await exportJpg(ctx.instance, ctx.snap);
        trackEvent('qr_downloaded', { qr_type: ctx.snap.type, file_format: 'jpg' });
        toast.show('JPG downloaded', { tone: 'success' });
      } catch (e) {
        toast.show(e.message || 'Download failed', { tone: 'error' });
      }
    },
    { signal }
  );

  function destroy() {
    abort.abort();
    unsubscribe();
    renderer.destroy();
    fieldsRoot?.replaceChildren();
    chipsHost?.replaceChildren();
    if (presetsHost) delete presetsHost.dataset.ready;
  }

  return { state, renderer, site: SITE, destroy };
}
