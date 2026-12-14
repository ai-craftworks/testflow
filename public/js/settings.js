/**
 * settings.js — Settings page UI. Reads/writes preferences through
 * window.TestFlowSettings (themes.js), which persists to localStorage.
 */
(function () {
  'use strict';

  const S = window.TestFlowSettings;
  if (!S) return;

  const CURATED_FONTS = [
    'Inter', 'system-ui', 'Segoe UI', 'Arial', 'Helvetica Neue', 'Calibri',
    'Verdana', 'Tahoma', 'Trebuchet MS', 'Candara', 'Corbel', 'Franklin Gothic Medium',
    'Gill Sans', 'Futura', 'Avenir', 'Avenir Next', 'Optima', 'Ubuntu', 'Cantarell',
    'Noto Sans', 'DejaVu Sans', 'Liberation Sans', 'Microsoft YaHei', 'Meiryo',
    'Yu Gothic', 'Malgun Gothic', 'Georgia', 'Times New Roman', 'Cambria', 'Constantia',
    'Palatino Linotype', 'Book Antiqua', 'Baskerville', 'Garamond', 'Noto Serif',
    'DejaVu Serif', 'DM Mono', 'Cascadia Code', 'Cascadia Mono', 'Consolas',
    'Courier New', 'Lucida Console', 'Menlo', 'Monaco', 'SF Mono', 'Fira Code',
    'JetBrains Mono', 'Source Code Pro', 'IBM Plex Mono', 'Ubuntu Mono', 'Noto Mono',
    'DejaVu Sans Mono', 'Liberation Mono', 'Impact', 'Comic Sans MS', 'Segoe Print',
    'Segoe Script', 'Papyrus', 'Chalkboard SE',
  ];

  const fontNames = new Set(CURATED_FONTS);
  let state = S.get();
  let fontTarget = 'ui';
  let savedTimer = null;

  const $ = (id) => document.getElementById(id);

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  const cssFamily = (family, mono) => S.fontStack(family, mono).replace(/"/g, "'");

  function init() {
    const els = {
      grid: $('theme-grid'),
      count: $('theme-count'),
      modeSwitch: $('mode-switch'),
      saved: $('settings-saved'),
      reset: $('reset-settings'),
      fontInput: $('font-input'),
      monoInput: $('mono-input'),
      browseUi: $('browse-ui-font'),
      browseMono: $('browse-mono-font'),
      browser: $('font-browser'),
      search: $('font-search'),
      scan: $('scan-fonts'),
      fontList: $('font-list'),
      fontStatus: $('font-status'),
      baseSize: $('base-size'),
      codeSize: $('code-size'),
      baseSizeValue: $('base-size-value'),
      codeSizeValue: $('code-size-value'),
    };

    if (!els.grid) return;

    // ── Rendering ────────────────────────────────────────────────
    function renderMode() {
      els.modeSwitch.querySelectorAll('[data-mode]').forEach((btn) => {
        const active = btn.dataset.mode === state.mode;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
    }

    function themeCard(theme) {
      const v = theme.variants[state.mode];
      const selected = theme.id === state.theme;
      return `
        <button type="button" class="theme-card${selected ? ' selected' : ''}"
                data-theme="${theme.id}" aria-pressed="${selected}"
                aria-label="${escapeHtml(theme.name)} (${state.mode})">
          <span class="theme-preview"
                style="--p-bg:${v.bg};--p-surface:${v.surf};--p-border:${v.bd};--p-muted:${v.tx3};--p-accent:${v.ac}">
            <span class="theme-preview-top"><i></i><i></i><i></i><span class="theme-preview-accent-dot"></span></span>
            <span class="theme-preview-body">
              <span class="theme-preview-side"></span>
              <span class="theme-preview-main">
                <span class="theme-preview-line" style="width:72%"></span>
                <span class="theme-preview-line" style="width:48%"></span>
                <span class="theme-preview-chip"></span>
              </span>
            </span>
            <span class="theme-card-check"><i class="bi bi-check-lg"></i></span>
          </span>
          <span class="theme-card-info">
            <span class="theme-card-name">${escapeHtml(theme.name)}</span>
            <span class="theme-card-mode">${state.mode}</span>
          </span>
        </button>`;
    }

    function renderThemes() {
      els.count.textContent = String(S.THEMES.length);
      els.grid.innerHTML = S.THEMES.map(themeCard).join('');
    }

    function renderFonts() {
      const query = (els.search.value || '').trim().toLowerCase();
      const selected = fontTarget === 'mono' ? state.monoFamily : state.fontFamily;
      const list = Array.from(fontNames)
        .filter((name) => !query || name.toLowerCase().includes(query))
        .sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }));

      if (!list.length) {
        els.fontList.innerHTML = '<p class="font-empty">No matching fonts. Type a family name above.</p>';
        return;
      }

      els.fontList.innerHTML = list.map((name) => {
        const mono = fontTarget === 'mono' || /mono|code|console|courier|consolas|menlo|monaco/i.test(name);
        const isSelected = name.toLowerCase() === String(selected).toLowerCase();
        return `
          <button type="button" class="font-option${isSelected ? ' selected' : ''}"
                  data-font="${escapeHtml(name)}" aria-pressed="${isSelected}">
            <span class="font-option-name" style="font-family:${cssFamily(name, mono)}">${escapeHtml(name)}</span>
            <span class="font-option-sample" style="font-family:${cssFamily(name, mono)}">Aa</span>
          </button>`;
      }).join('');
    }

    function syncInputs() {
      els.fontInput.value = state.fontFamily;
      els.monoInput.value = state.monoFamily;
      els.baseSize.value = state.baseSize;
      els.codeSize.value = state.codeSize;
      els.baseSizeValue.textContent = state.baseSize + 'px';
      els.codeSizeValue.textContent = state.codeSize + 'px';
    }

    function syncUI() {
      state = S.get();
      syncInputs();
      renderMode();
      renderThemes();
      renderFonts();
    }

    function markSaved(label) {
      els.saved.textContent = label || 'Saved';
      clearTimeout(savedTimer);
      savedTimer = setTimeout(() => { els.saved.textContent = ''; }, 2200);
    }

    // ── Theme & mode ─────────────────────────────────────────────
    els.modeSwitch.addEventListener('click', (event) => {
      const btn = event.target.closest('[data-mode]');
      if (!btn) return;
      state = S.set({ mode: btn.dataset.mode });
      renderMode();
      renderThemes();
      markSaved();
    });

    els.grid.addEventListener('click', (event) => {
      const card = event.target.closest('[data-theme]');
      if (!card) return;
      state = S.set({ theme: card.dataset.theme });
      renderThemes();
      const selected = els.grid.querySelector('.theme-card.selected');
      if (selected) selected.focus();
      markSaved();
    });

    // ── Fonts ────────────────────────────────────────────────────
    function openBrowser(target) {
      fontTarget = target;
      els.browser.hidden = false;
      els.search.value = '';
      els.search.placeholder = target === 'mono' ? 'Search code fonts…' : 'Search interface fonts…';
      els.fontStatus.textContent = target === 'mono' ? 'Choosing a code font' : 'Choosing an interface font';
      renderFonts();
      els.search.focus();
      els.browser.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }

    els.browseUi.addEventListener('click', () => openBrowser('ui'));
    els.browseMono.addEventListener('click', () => openBrowser('mono'));

    els.fontList.addEventListener('click', (event) => {
      const option = event.target.closest('[data-font]');
      if (!option) return;
      const key = fontTarget === 'mono' ? 'monoFamily' : 'fontFamily';
      state = S.set({ [key]: option.dataset.font });
      syncInputs();
      els.fontStatus.textContent = `Applied “${option.dataset.font}”`;
      markSaved();
      renderFonts();
      const selected = els.fontList.querySelector('.font-option.selected');
      if (selected) selected.focus();
    });

    els.search.addEventListener('input', renderFonts);

    function commitInput(input, key) {
      const value = input.value.trim() || S.DEFAULTS[key];
      state = S.set({ [key]: value });
      syncInputs();
      renderFonts();
      markSaved();
    }

    els.fontInput.addEventListener('change', () => commitInput(els.fontInput, 'fontFamily'));
    els.monoInput.addEventListener('change', () => commitInput(els.monoInput, 'monoFamily'));

    [els.fontInput, els.monoInput].forEach((input) => {
      input.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
          event.preventDefault();
          input.blur();
        }
      });
    });

    els.scan.addEventListener('click', async () => {
      if (typeof window.queryLocalFonts !== 'function') {
        els.fontStatus.textContent = 'This browser cannot list installed fonts.';
        return;
      }
      els.scan.disabled = true;
      els.fontStatus.textContent = 'Requesting font access…';
      try {
        const installed = Array.from(await window.queryLocalFonts());
        const families = new Set(installed.map((font) => font.family).filter(Boolean));
        families.forEach((family) => fontNames.add(family));
        renderFonts();
        els.fontStatus.textContent = `${families.size} installed font families found`;
      } catch (error) {
        const denied = error && (error.name === 'NotAllowedError' || error.name === 'SecurityError');
        els.fontStatus.textContent = denied
          ? 'Font access was denied. Choose a font manually.'
          : 'Could not read installed fonts. Choose a font manually.';
      } finally {
        els.scan.disabled = false;
      }
    });

    if (typeof window.queryLocalFonts !== 'function') {
      els.scan.disabled = true;
      els.scan.title = 'Installed font scanning is not supported in this browser';
      els.scan.innerHTML = '<i class="bi bi-cpu"></i> Scan unavailable';
    }

    // ── Sizes ────────────────────────────────────────────────────
    els.baseSize.addEventListener('input', () => {
      state = S.set({ baseSize: els.baseSize.value });
      els.baseSizeValue.textContent = state.baseSize + 'px';
      markSaved();
    });

    els.codeSize.addEventListener('input', () => {
      state = S.set({ codeSize: els.codeSize.value });
      els.codeSizeValue.textContent = state.codeSize + 'px';
      markSaved();
    });

    // ── Reset ────────────────────────────────────────────────────
    els.reset.addEventListener('click', () => {
      if (!window.confirm('Reset theme, fonts and sizes to their defaults?')) return;
      state = S.reset();
      syncUI();
      markSaved('Defaults restored');
      if (window.showToast) window.showToast('Settings reset to defaults', 'success');
    });

    // Keep a second settings tab in sync (storage events only fire cross-tab).
    window.addEventListener('storage', (event) => {
      if (event.key === S.STORAGE_KEY) syncUI();
    });

    syncUI();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
