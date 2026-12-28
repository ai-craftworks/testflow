/* ── Modal ── */
function openModal(id) {
  const el = document.getElementById(id);
  if (el) { el.classList.add('open'); el.querySelector('.modal')?.focus(); }
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('open');
}
document.addEventListener('click', e => {
  const closeBtn = e.target.closest('[data-close-modal]');
  if (closeBtn) {
    closeModal(closeBtn.dataset.closeModal);
    return;
  }
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('open');
    return;
  }
  const openBtn = e.target.closest('[data-modal]');
  if (openBtn) openModal(openBtn.dataset.modal);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
});

/* ── Tabs ── */
document.addEventListener('click', e => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  const tabSet = btn.closest('.tab-set');
  if (!tabSet) return;
  tabSet.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const target = btn.dataset.tab;
  tabSet.querySelectorAll('.tab-panel').forEach(p => {
    p.classList.toggle('active', p.id === target);
  });
});

/* ── Color swatches ── */
document.querySelectorAll('.color-swatch').forEach(sw => {
  sw.addEventListener('click', () => {
    sw.closest('.color-swatches').querySelectorAll('.color-swatch').forEach(s => s.classList.remove('selected'));
    sw.classList.add('selected');
    const inp = document.getElementById(sw.dataset.target);
    if (inp) inp.value = sw.dataset.color;
  });
});

/* ── Collapsible result rows ── */
document.addEventListener('click', e => {
  const hdr = e.target.closest('.run-result-header');
  if (!hdr) return;
  const body = hdr.nextElementSibling;
  if (body?.classList.contains('run-result-body')) {
    body.classList.toggle('open');
    const arrow = hdr.querySelector('.result-arrow');
    if (arrow) arrow.classList.toggle('open', body.classList.contains('open'));
  }
});

/* ── Status update (AJAX) ── */
document.addEventListener('change', async e => {
  const sel = e.target.closest('.result-status-select');
  if (!sel) return;
  const url = sel.dataset.url;
  try {
    const r = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: sel.value })
    });
    if (r.ok) {
      showToast('Status updated', 'success');
      const badge = sel.closest('.run-result-header')?.querySelector('.result-status-badge');
      if (badge) {
        badge.textContent = sel.value.replace(/_/g, ' ').replace(/\b\w/g, ch => ch.toUpperCase());
        badge.className = 'status-badge result-status-badge ' + sel.value;
      }
      const resultRow = sel.closest('.run-result-row');
      if (resultRow) resultRow.dataset.status = sel.value;
      // update progress counts
      updateProgress();
    }
  } catch { }
});

function updateProgress() {
  const selects = document.querySelectorAll('.result-status-select');
  const counts = { passed: 0, failed: 0, blocked: 0, skipped: 0, pending: 0 };
  let total = selects.length;
  selects.forEach(s => { if (counts[s.value] !== undefined) counts[s.value]++; });

  const bar = document.querySelector('.progress-stacked');
  if (bar && total > 0) {
    ['passed', 'failed', 'blocked', 'skipped', 'pending'].forEach(st => {
      const seg = bar.querySelector(`.seg-${st}`);
      if (seg) seg.style.width = ((counts[st] / total) * 100) + '%';
    });
  }
  Object.keys(counts).forEach(st => {
    const el = document.querySelector(`.count-${st}`);
    if (el) el.textContent = counts[st];
  });
}

/* ── Toast ── */
let toastContainer;
function showToast(msg, type = '') {
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.className = 'toast-container';
    document.body.appendChild(toastContainer);
  }
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.textContent = msg;
  toastContainer.appendChild(t);
  requestAnimationFrame(() => t.classList.add('show'));
  setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 200); }, 2500);
}

/* ── Rich Text Editor (Quill) ── */
const quillInstances = new WeakMap();
const quillMeta = new WeakMap();
let localVideoBlotRegistered = false;

function registerLocalVideoBlot() {
  if (localVideoBlotRegistered || !window.Quill) return;
  try {
    const BlockEmbed = window.Quill.import('blots/block/embed');
    class LocalVideoBlot extends BlockEmbed {
      static create(value) {
        const node = super.create(value);
        node.setAttribute('controls', '');
        node.setAttribute('preload', 'metadata');
        node.setAttribute('src', typeof value === 'string' ? value : (value && value.url) || '');
        return node;
      }
      static value(node) { return node.getAttribute('src'); }
    }
    LocalVideoBlot.blotName = 'localVideo';
    LocalVideoBlot.tagName = 'video';
    window.Quill.register(LocalVideoBlot, true);
    localVideoBlotRegistered = true;
  } catch (e) { /* ignore */ }
}

async function uploadImage(file) {
  const fd = new FormData();
  fd.append('image', file);
  try {
    const r = await fetch('/upload/image', { method: 'POST', body: fd });
    const data = await r.json();
    return data.url;
  } catch { return null; }
}

async function uploadVideo(file) {
  const fd = new FormData();
  fd.append('video', file);
  try {
    const r = await fetch('/upload/video', { method: 'POST', body: fd });
    const data = await r.json();
    return data.url;
  } catch { return null; }
}

const QUILL_TOOLBAR = [
  [{ header: [2, 3, false] }],
  ['bold', 'italic', 'underline', 'strike'],
  [{ list: 'ordered' }, { list: 'bullet' }],
  ['blockquote', 'code-block'],
  ['link', 'image', 'video'],
  ['clean']
];

function setQuillContent(quill, html) {
  if (!quill) return;
  const value = String(html || '');
  if (!value.trim()) {
    quill.setContents([], 'silent');
    return;
  }
  try {
    if (quill.clipboard && typeof quill.clipboard.convert === 'function') {
      let delta;
      try { delta = quill.clipboard.convert({ html: value }); }
      catch (e) { delta = quill.clipboard.convert(value); }
      if (delta && typeof quill.setContents === 'function') {
        quill.setContents(delta, 'silent');
        return;
      }
    }
  } catch (e) { /* fall through */ }
  quill.root.innerHTML = value;
}

function getQuillContent(quill) {
  if (!quill) return '';
  try {
    const html = typeof quill.getSemanticHTML === 'function' ? quill.getSemanticHTML() : quill.root.innerHTML;
    const cleaned = String(html || '').trim();
    if (!cleaned || cleaned === '<p></p>' || cleaned === '<p><br></p>') return '';
    return cleaned;
  } catch (e) { return ''; }
}

function isQuillEmpty(quill) {
  if (!quill) return true;
  if (quill.getText().trim().length > 0) return false;
  return !quill.root.querySelector('img, video, iframe');
}

function insertQuillEmbed(quill, type, url) {
  if (!quill || !url) return;
  const range = quill.getSelection(true);
  const index = range ? range.index : quill.getLength();
  quill.insertEmbed(index, type, url, 'user');
  quill.setSelection(index + 1, 0, 'silent');
}

function pickUploadFile(accept, callback) {
  const inp = document.createElement('input');
  inp.type = 'file';
  inp.accept = accept;
  inp.onchange = () => { if (inp.files && inp.files[0]) callback(inp.files[0]); };
  inp.click();
}

function createQuillEditor(container, options = {}) {
  if (!container || !window.Quill) return null;
  if (quillInstances.has(container)) return quillInstances.get(container);
  registerLocalVideoBlot();
  const hidden = options.hidden || null;
  const placeholder = options.placeholder !== undefined ? options.placeholder : (container.dataset.placeholder || '');
  const quill = new window.Quill(container, {
    theme: 'snow',
    placeholder: placeholder,
    modules: { toolbar: options.toolbar || QUILL_TOOLBAR }
  });
  quillInstances.set(container, quill);
  quillMeta.set(container, { hidden, quill });

  function syncHidden() {
    if (!hidden) return;
    hidden.value = isQuillEmpty(quill) ? '' : getQuillContent(quill);
  }

  const toolbar = quill.getModule('toolbar');
  if (toolbar) {
    toolbar.addHandler('image', () => {
      pickUploadFile('image/*', async (file) => {
        const url = await uploadImage(file);
        if (url) insertQuillEmbed(quill, 'image', url);
      });
    });
    toolbar.addHandler('video', () => {
      pickUploadFile('video/*', async (file) => {
        const url = await uploadVideo(file);
        if (url) insertQuillEmbed(quill, 'localVideo', url);
      });
    });
  }

  // Paste images directly from the clipboard.
  quill.root.addEventListener('paste', e => {
    const items = e.clipboardData && e.clipboardData.items;
    if (!items) return;
    for (const item of items) {
      if (item.type && item.type.startsWith('image/')) {
        const file = item.getAsFile();
        if (!file) continue;
        e.preventDefault();
        e.stopPropagation();
        uploadImage(file).then(url => { if (url) insertQuillEmbed(quill, 'image', url); });
        return;
      }
    }
  }, true);

  // Drag/drop images and videos.
  quill.root.addEventListener('drop', async e => {
    const files = e.dataTransfer && e.dataTransfer.files;
    if (!files || !files.length) return;
    for (const file of Array.from(files)) {
      if (file.type.startsWith('image/')) {
        e.preventDefault();
        const url = await uploadImage(file);
        if (url) insertQuillEmbed(quill, 'image', url);
      } else if (file.type.startsWith('video/')) {
        e.preventDefault();
        const url = await uploadVideo(file);
        if (url) insertQuillEmbed(quill, 'localVideo', url);
      }
    }
  });

  quill.on('text-change', () => {
    syncHidden();
    if (typeof options.onChange === 'function') options.onChange(quill);
  });

  const initial = options.value !== undefined ? options.value : (hidden ? hidden.value : '');
  if (initial && String(initial).trim()) setQuillContent(quill, initial);
  syncHidden();
  return quill;
}

function resetQuillEditor(container) {
  const quill = quillInstances.get(container);
  if (!quill) return;
  quill.setContents([], 'silent');
  const meta = quillMeta.get(container);
  if (meta && meta.hidden) meta.hidden.value = '';
}

function initQuillEditors(root = document) {
  if (!window.Quill) return;
  root.querySelectorAll('[data-quill]').forEach(container => {
    if (quillInstances.has(container)) return;
    const wrap = container.closest('.quill-editor-wrap');
    const hidden = wrap ? wrap.querySelector('input[type="hidden"]') : null;
    createQuillEditor(container, {
      hidden,
      value: hidden ? hidden.value : '',
      placeholder: container.dataset.placeholder || ''
    });
  });
}

async function toggleNoteQuillEdit(noteCard, contentEl, editBtn, editUrl) {
  const existing = noteCard._quillEdit;
  if (!existing) {
    const host = document.createElement('div');
    host.className = 'note-quill-edit';
    const container = document.createElement('div');
    container.setAttribute('data-quill', '');
    host.appendChild(container);
    contentEl.style.display = 'none';
    contentEl.parentNode.insertBefore(host, contentEl.nextSibling);
    const quill = createQuillEditor(container, { value: contentEl.innerHTML, placeholder: 'Edit note…' });
    noteCard._quillEdit = { host, container, quill };
    editBtn.textContent = 'Save';
    if (quill) quill.focus();
    return;
  }
  const content = getQuillContent(existing.quill).trim();
  if (!content) { showToast('Note is empty', 'error'); return; }
  editBtn.disabled = true;
  try {
    const r = await fetch(editUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content })
    });
    const data = await r.json();
    if (data.ok) {
      contentEl.innerHTML = content;
      contentEl.style.display = '';
      existing.host.remove();
      noteCard._quillEdit = null;
      editBtn.textContent = 'Edit';
      showToast('Note updated', 'success');
    } else {
      showToast('Error updating note', 'error');
    }
  } catch { showToast('Error', 'error'); }
  finally { editBtn.disabled = false; }
}

window.initQuillEditors = initQuillEditors;
window.createQuillEditor = createQuillEditor;
window.resetQuillEditor = resetQuillEditor;
window.toggleNoteQuillEdit = toggleNoteQuillEdit;
window.getQuillEditor = (container) => quillInstances.get(container);

initQuillEditors();
document.addEventListener('DOMContentLoaded', () => initQuillEditors());

/* ── Select all test cases ── */
document.addEventListener('change', e => {
  const master = e.target.closest('#select-all-cases');
  if (!master) return;
  document.querySelectorAll('.case-checkbox').forEach(c => c.checked = master.checked);
});

/* ── Case filter/search ── */
const caseSearch = document.getElementById('case-search');
if (caseSearch) {
  caseSearch.addEventListener('input', () => {
    const q = caseSearch.value.toLowerCase();
    document.querySelectorAll('.tc-card').forEach(card => {
      const text = card.textContent.toLowerCase();
      card.style.display = text.includes(q) ? '' : 'none';
    });
  });
}

/* ── Test plan source toggle (plan vs manual) ── */
const runSourceSelect = document.getElementById('run-source');
if (runSourceSelect) {
  function toggleRunSource() {
    const v = runSourceSelect.value;
    document.getElementById('run-plan-section')?.classList.toggle('hidden', v !== 'plan');
    document.getElementById('run-manual-section')?.classList.toggle('hidden', v !== 'manual');
  }
  runSourceSelect.addEventListener('change', toggleRunSource);
  toggleRunSource();
}

/* ── Confirm delete (delegated) ── */
document.addEventListener('click', e => {
  const btn = e.target.closest('[data-confirm]');
  if (!btn) return;
  if (!confirm(btn.dataset.confirm || 'Are you sure?')) {
    e.preventDefault();
    e.stopPropagation();
  }
});

/* small helpers */
function $(s) { return document.querySelector(s); }
function $$(s) { return document.querySelectorAll(s); }

/* ── Accordion ── */
document.addEventListener('click', e => {
  const trigger = e.target.closest('.accordion-trigger');
  if (!trigger) return;
  const group = trigger.closest('.accordion-group');
  const body = group.querySelector('.accordion-body');
  const isOpen = body.classList.contains('open');
  body.classList.toggle('open', !isOpen);
  trigger.setAttribute('aria-expanded', String(!isOpen));
});

/* ── Issue multi-select toggle ── */
const issueSelectTrigger = document.getElementById('issue-multiselect-trigger');
const issueSelectDropdown = document.getElementById('issue-multiselect-dropdown');

if (issueSelectTrigger && issueSelectDropdown) {
  issueSelectTrigger.addEventListener('click', function(e) {
    e.stopPropagation();
    const isOpen = issueSelectDropdown.style.display !== 'none';
    issueSelectDropdown.style.display = isOpen ? 'none' : 'block';
  });

  document.addEventListener('click', function(e) {
    if (!issueSelectDropdown) return;
    if (e.target.closest('#issue-multiselect')) return;
    issueSelectDropdown.style.display = 'none';
  });

  // Update trigger label to show selected count
  document.querySelectorAll('.issue-checkbox').forEach(function(cb) {
    cb.addEventListener('change', function() {
      const checked = document.querySelectorAll('.issue-checkbox:checked').length;
      const label = document.getElementById('issue-select-label');
      if (label) {
        label.textContent = checked === 0 ? 'Select issues to link…' : checked + ' issue' + (checked !== 1 ? 's' : '') + ' linked';
        label.style.color = checked === 0 ? 'var(--text-3)' : 'var(--text)';
      }
    });
  });
}

/* ── Code language select sync ── */
document.querySelectorAll('.code-lang-select').forEach(function(sel) {
  sel.addEventListener('change', function() {
    const targetId = this.dataset.target;
    const hidden = document.getElementById(targetId);
    if (hidden) hidden.value = this.value;
  });
});


/* ── Repo case group filter + inline add ── */
(function () {
  const filterBar = document.getElementById('case-group-filters');
  const tbody = document.getElementById('repo-cases-tbody');
  const searchInput = document.getElementById('case-filter-search');
  const emptyState = document.getElementById('case-filter-empty');
  if (!filterBar || !tbody) return;

  let activeGroup = 'all';

  function getRows() {
    return Array.from(tbody.querySelectorAll('tr.case-row'));
  }

  function renumber() {
    let n = 1;
    getRows().forEach(row => {
      if (row.style.display === 'none') return;
      const cell = row.querySelector('.case-sno');
      if (cell) cell.textContent = n++;
    });
  }

  function updateCounts() {
    const rows = getRows();
    const total = rows.length;
    const ungrouped = rows.filter(r => r.dataset.groupId === 'ungrouped').length;
    const badge = document.getElementById('case-count-badge');
    if (badge) badge.textContent = total;
    const tabBadge = document.getElementById('tab-cases-count');
    if (tabBadge) tabBadge.textContent = total;
    const allBtn = filterBar.querySelector('[data-group-filter="all"] .count');
    if (allBtn) allBtn.textContent = total;
    const unBtn = document.getElementById('count-ungrouped');
    if (unBtn) unBtn.textContent = ungrouped;
    filterBar.querySelectorAll('[data-group-count]').forEach(el => {
      const gid = el.getAttribute('data-group-count');
      el.textContent = rows.filter(r => r.dataset.groupId === String(gid)).length;
    });
  }

  function applyFilter() {
    const q = (searchInput ? searchInput.value : '').toLowerCase().trim();
    let visible = 0;
    getRows().forEach(row => {
      const groupId = row.dataset.groupId || 'ungrouped';
      const title = (row.dataset.title || '').toLowerCase();
      const tags = (row.dataset.tags || '').toLowerCase();
      const matchGroup = activeGroup === 'all' || String(groupId) === String(activeGroup);
      const matchSearch = !q || title.includes(q) || tags.includes(q);
      const show = matchGroup && matchSearch;
      row.style.display = show ? '' : 'none';
      if (show) visible++;
    });
    renumber();
    if (emptyState) emptyState.style.display = (visible === 0 && getRows().length > 0) ? '' : 'none';
  }

  filterBar.addEventListener('click', e => {
    const btn = e.target.closest('[data-group-filter]');
    if (!btn) return;
    filterBar.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
    btn.classList.add('active');
    activeGroup = btn.getAttribute('data-group-filter');
    // sync inline add group select
    const groupSelect = document.getElementById('inline-case-group');
    if (groupSelect) {
      if (activeGroup !== 'all' && activeGroup !== 'ungrouped') groupSelect.value = activeGroup;
      else if (activeGroup === 'ungrouped') groupSelect.value = '';
    }
    applyFilter();
  });

  if (searchInput) searchInput.addEventListener('input', applyFilter);

  // Inline add
  const saveBtn = document.getElementById('inline-case-save');
  const titleInput = document.getElementById('inline-case-title');
  const addRow = document.getElementById('inline-add-row');
  if (saveBtn && titleInput && addRow) {
    const project = addRow.dataset.project;
    const repo = addRow.dataset.repo;
    const endpoint = `/projects/${project}/repos/${repo}/cases`;

    async function saveInline() {
      const title = titleInput.value.trim();
      if (!title) { titleInput.focus(); titleInput.style.borderColor = 'var(--red)'; return; }
      titleInput.style.borderColor = '';
      const inlineGroupSelect = document.getElementById('inline-case-group');
      if (inlineGroupSelect && inlineGroupSelect.value === '__new__') {
        const createRow = inlineGroupSelect.nextElementSibling;
        if (createRow && createRow.classList.contains('group-create-row')) {
          createRow.hidden = false;
          const inp = createRow.querySelector('input');
          if (inp) inp.focus();
        }
        return;
      }
      saveBtn.disabled = true;
      saveBtn.textContent = '...';
      const payload = {
        title,
        priority: document.getElementById('inline-case-priority').value,
        type: document.getElementById('inline-case-type').value,
        status: document.getElementById('inline-case-status').value,
        group_id: document.getElementById('inline-case-group').value || '',
        tags: (document.getElementById('inline-case-tags')?.value || '').trim(),
      };
      try {
        const res = await fetch(endpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok || !data.ok) throw new Error(data.error || 'Failed');
        const tc = data.case;
        const tr = document.createElement('tr');
        tr.className = 'case-row';
        tr.dataset.caseId = tc.id;
        tr.dataset.groupId = tc.group_id ? String(tc.group_id) : 'ungrouped';
        tr.dataset.groupName = tc.group_name || '';
        tr.dataset.title = tc.title || '';
        tr.dataset.tags = tc.tags || '';
        tr.dataset.priority = tc.priority || 'medium';
        tr.dataset.type = tc.type || 'functional';
        tr.dataset.status = tc.status || 'active';
        const caseUrl = `/projects/${project}/repos/${repo}/cases/${tc.id}`;
        const editUrl = caseUrl + '/edit';
        const delUrl = caseUrl + '/delete';
        const pri = tc.priority || 'medium';
        const type = tc.type || 'functional';
        const status = tc.status || 'active';
        const groupName = tc.group_name || '—';
        const tags = tc.tags ? `<span class="case-tags text-muted" title="${escapeHtml(tc.tags)}">${escapeHtml(tc.tags)}</span>` : '<span class="text-muted">—</span>';
        tr.innerHTML = `
          <td class="col-order case-sno"></td>
          <td class="col-case"><a class="case-link" href="${caseUrl}" title="${escapeHtml(tc.title)}">${escapeHtml(tc.title)}</a></td>
          <td><span class="priority-badge ${pri}"><span class="priority-dot ${pri}"></span>${cap(pri)}</span></td>
          <td><span class="badge badge-gray">${typeLabel(type)}</span></td>
          <td><span class="status-badge ${status}">${cap(status)}</span></td>
          <td class="col-group"><span class="text-muted">${escapeHtml(groupName)}</span></td>
          <td class="col-tags">${tags}</td>
          <td class="col-actions"><div class="btn-group">
            <a href="${editUrl}" class="btn btn-ghost btn-icon btn-sm" title="Edit"><i class="bi bi-pencil"></i></a>
            <form action="${delUrl}" method="POST" style="display:inline"><button type="submit" class="btn btn-ghost btn-icon btn-sm text-danger" title="Delete" data-confirm="Delete this test case?"><i class="bi bi-trash3"></i></button></form>
          </div></td>`;
        tbody.insertBefore(tr, addRow);
        titleInput.value = '';
        const tagsInput = document.getElementById('inline-case-tags');
        if (tagsInput) tagsInput.value = '';
        updateCounts();
        applyFilter();
        titleInput.focus();
      } catch (err) {
        alert(err.message || 'Could not add test case');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = 'Add';
      }
    }

    function escapeHtml(s) { return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
    function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : ''; }
    function typeLabel(t) { return ({functional:'Functional',regression:'Regression',smoke:'Smoke',performance:'Performance',security:'Security',usability:'Usability',other:'Other'})[t] || t; }

    saveBtn.addEventListener('click', saveInline);
    titleInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); saveInline(); }
    });
    titleInput.addEventListener('input', () => { titleInput.style.borderColor = ''; });
  }

  updateCounts();
  applyFilter();
})();

/* ── Export test cases modal (all grouped or selected) ── */
(function () {
  const modal = document.getElementById('modal-export-cases');
  const form = document.getElementById('export-cases-form');
  const groupsEl = document.getElementById('export-groups');
  const searchEl = document.getElementById('export-case-search');
  const selectAllBtn = document.getElementById('export-select-all');
  const clearBtn = document.getElementById('export-clear-all');
  const countEl = document.getElementById('export-selected-count');
  const submitBtn = document.getElementById('export-selected-btn');
  const tbody = document.getElementById('repo-cases-tbody');
  if (!modal || !form || !groupsEl || !tbody) return;

  const escapeHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));
  const cap = (s) => s ? s.charAt(0).toUpperCase() + s.slice(1) : '';
  const typeLabel = (t) => ({
    functional: 'Functional', regression: 'Regression', smoke: 'Smoke',
    performance: 'Performance', security: 'Security', usability: 'Usability', other: 'Other'
  }[t] || t);

  function getRows() {
    return Array.from(tbody.querySelectorAll('tr.case-row'));
  }

  function getGroupDefs() {
    const defs = Array.from(document.querySelectorAll('#case-group-filters [data-group-filter]'))
      .filter(chip => chip.getAttribute('data-group-filter') !== 'all')
      .map(chip => ({
        id: String(chip.getAttribute('data-group-filter')),
        name: chip.getAttribute('data-group-name') || (chip.getAttribute('data-group-filter') === 'ungrouped' ? 'Ungrouped' : chip.textContent.trim()),
      }));
    const ungrouped = defs.filter(g => g.id === 'ungrouped');
    const named = defs.filter(g => g.id !== 'ungrouped');
    return named.concat(ungrouped);
  }

  function allChecks() {
    return Array.from(groupsEl.querySelectorAll('.export-case-check'));
  }

  function updateState() {
    const checks = allChecks();
    const selected = checks.filter(c => c.checked).length;
    if (countEl) countEl.textContent = selected + ' selected';
    if (submitBtn) submitBtn.disabled = selected === 0;

    groupsEl.querySelectorAll('.export-group').forEach(groupEl => {
      const toggle = groupEl.querySelector('.export-group-toggle');
      if (!toggle) return;
      const visibleChecks = Array.from(groupEl.querySelectorAll('.export-case-row'))
        .filter(row => row.style.display !== 'none')
        .map(row => row.querySelector('.export-case-check'))
        .filter(Boolean);
      const checked = visibleChecks.filter(c => c.checked).length;
      toggle.disabled = visibleChecks.length === 0;
      toggle.checked = visibleChecks.length > 0 && checked === visibleChecks.length;
      toggle.indeterminate = checked > 0 && checked < visibleChecks.length;
    });
  }

  function applySearch() {
    const q = (searchEl && searchEl.value || '').trim().toLowerCase();
    groupsEl.querySelectorAll('.export-group').forEach(groupEl => {
      let visible = 0;
      groupEl.querySelectorAll('.export-case-row').forEach(row => {
        const text = row.getAttribute('data-search') || '';
        const match = !q || text.includes(q);
        row.style.display = match ? '' : 'none';
        if (match) visible++;
      });
      groupEl.style.display = visible ? '' : 'none';
    });
    updateState();
  }

  function build() {
    const rows = getRows();
    const groupDefs = getGroupDefs();
    const known = new Set(groupDefs.map(g => g.id));
    const rowGroups = new Map();
    groupDefs.forEach(g => rowGroups.set(g.id, []));

    rows.forEach(row => {
      const gid = String(row.dataset.groupId || 'ungrouped');
      if (!known.has(gid)) {
        known.add(gid);
        groupDefs.push({ id: gid, name: row.dataset.groupName || (gid === 'ungrouped' ? 'Ungrouped' : 'Group') });
        rowGroups.set(gid, []);
      }
      rowGroups.get(gid).push(row);
    });

    const sections = groupDefs
      .map(g => ({ id: g.id, name: g.name, rows: rowGroups.get(g.id) || [] }))
      .filter(g => g.rows.length > 0);

    if (!sections.length) {
      groupsEl.innerHTML = '<div class="export-empty">No test cases in this repository yet.</div>';
    } else {
      groupsEl.innerHTML = sections.map(group => {
        const casesHtml = group.rows.map(row => {
          const id = row.dataset.caseId || '';
          const title = row.dataset.title || '';
          const tags = row.dataset.tags || '';
          const priority = (row.dataset.priority || 'medium').toLowerCase();
          const type = (row.dataset.type || 'functional').toLowerCase();
          const status = (row.dataset.status || 'active').toLowerCase();
          const search = `${title} ${tags} ${typeLabel(type)} ${cap(priority)} ${cap(status)}`.toLowerCase();
          return `
            <label class="export-case-row" data-search="${escapeHtml(search)}">
              <input type="checkbox" name="ids" value="${escapeHtml(id)}" class="export-case-check" data-export-group="${escapeHtml(group.id)}">
              <span class="export-case-title" title="${escapeHtml(title)}">${escapeHtml(title)}</span>
              <span class="priority-badge ${escapeHtml(priority)}"><span class="priority-dot ${escapeHtml(priority)}"></span>${escapeHtml(cap(priority))}</span>
              <span class="badge badge-gray">${escapeHtml(typeLabel(type))}</span>
              <span class="status-badge ${escapeHtml(status)}">${escapeHtml(cap(status))}</span>
            </label>`;
        }).join('');
        return `
          <div class="export-group" data-export-group="${escapeHtml(group.id)}">
            <div class="export-group-head">
              <label class="export-group-label">
                <input type="checkbox" class="export-group-toggle" data-export-group="${escapeHtml(group.id)}">
                <span class="export-group-name">${escapeHtml(group.name)}</span>
              </label>
              <span class="badge badge-gray">${group.rows.length}</span>
            </div>
            <div class="export-group-cases">${casesHtml}</div>
          </div>`;
      }).join('');
    }
    if (searchEl) searchEl.value = '';
    applySearch();
  }

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-modal="modal-export-cases"]');
    if (!trigger) return;
    build();
    if (searchEl) setTimeout(() => searchEl.focus(), 0);
  });

  groupsEl.addEventListener('change', (event) => {
    const groupToggle = event.target.closest('.export-group-toggle');
    if (groupToggle) {
      const groupEl = groupToggle.closest('.export-group');
      if (groupEl) {
        groupEl.querySelectorAll('.export-case-row').forEach(row => {
          if (row.style.display === 'none') return;
          const check = row.querySelector('.export-case-check');
          if (check) check.checked = groupToggle.checked;
        });
      }
    }
    updateState();
  });

  if (searchEl) searchEl.addEventListener('input', applySearch);

  if (selectAllBtn) {
    selectAllBtn.addEventListener('click', () => {
      groupsEl.querySelectorAll('.export-case-row').forEach(row => {
        if (row.style.display === 'none') return;
        const check = row.querySelector('.export-case-check');
        if (check) check.checked = true;
      });
      updateState();
    });
  }

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      allChecks().forEach(check => { check.checked = false; });
      updateState();
    });
  }

  form.addEventListener('submit', (event) => {
    const selected = allChecks().filter(check => check.checked).length;
    if (!selected) {
      event.preventDefault();
      updateState();
      return;
    }
    if (typeof closeModal === 'function') {
      setTimeout(() => closeModal('modal-export-cases'), 150);
    }
  });
})();

/* ── Inline "create new group" in test case group dropdowns ── */
(function () {
  const rows = new WeakMap();
  const escapeHtml = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[c]));

  function ensureRow(select) {
    if (rows.has(select)) return rows.get(select);
    const row = document.createElement('div');
    row.className = 'group-create-row';
    row.hidden = true;
    row.innerHTML = `
      <input type="text" class="form-control form-control-sm" placeholder="New group name" maxlength="200" aria-label="New group name">
      <button type="button" class="btn btn-primary btn-sm group-create-save">Add</button>
      <button type="button" class="btn btn-secondary btn-sm group-create-cancel">Cancel</button>`;
    select.insertAdjacentElement('afterend', row);
    const input = row.querySelector('input');
    const saveBtn = row.querySelector('.group-create-save');
    const cancelBtn = row.querySelector('.group-create-cancel');

    function cancel() {
      row.hidden = true;
      select.value = select.dataset.prevValue !== undefined
        ? select.dataset.prevValue
        : (select.options[0] ? select.options[0].value : '');
      input.value = '';
    }

    async function submit() {
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      saveBtn.disabled = true;
      const originalLabel = saveBtn.textContent;
      saveBtn.textContent = '...';
      try {
        const res = await fetch(select.dataset.groupUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest'
          },
          body: JSON.stringify({ name })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data.ok || !data.group) throw new Error(data.error || 'Could not create group');
        const group = data.group;
        const groupId = String(group.id);

        document.querySelectorAll('select[data-group-create]').forEach(other => {
          if (other.dataset.groupUrl !== select.dataset.groupUrl) return;
          if (!Array.from(other.options).some(opt => opt.value === groupId)) {
            const opt = document.createElement('option');
            opt.value = groupId;
            opt.textContent = group.name;
            const newOpt = other.querySelector('option[value="__new__"]');
            if (newOpt) other.insertBefore(opt, newOpt); else other.appendChild(opt);
          }
          if (other === select) {
            other.value = groupId;
            other.dataset.prevValue = groupId;
          }
        });

        const filterBar = document.getElementById('case-group-filters');
        if (filterBar && !filterBar.querySelector('[data-group-filter="' + groupId + '"]')) {
          const chip = document.createElement('button');
          chip.type = 'button';
          chip.className = 'filter-chip';
          chip.dataset.groupFilter = groupId;
          chip.dataset.groupName = group.name;
          chip.innerHTML = escapeHtml(group.name) + ' <span class="count" data-group-count="' + escapeHtml(groupId) + '">0</span>';
          filterBar.appendChild(chip);
        }

        row.hidden = true;
        input.value = '';
        select.focus();
        select.dispatchEvent(new Event('change', { bubbles: true }));
        if (typeof showToast === 'function') showToast('Group created', 'success');
      } catch (err) {
        if (typeof showToast === 'function') showToast(err.message || 'Could not create group', 'error');
        else alert(err.message || 'Could not create group');
      } finally {
        saveBtn.disabled = false;
        saveBtn.textContent = originalLabel;
      }
    }

    saveBtn.addEventListener('click', submit);
    cancelBtn.addEventListener('click', cancel);
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); e.stopPropagation(); submit(); }
      if (e.key === 'Escape') { e.preventDefault(); cancel(); }
    });
    rows.set(select, row);
    return row;
  }

  function openRow(select) {
    const row = ensureRow(select);
    row.hidden = false;
    const input = row.querySelector('input');
    if (input) { input.value = ''; input.focus(); }
  }

  document.querySelectorAll('select[data-group-create]').forEach(select => {
    if (!select.querySelector('option[value="__new__"]')) {
      const opt = document.createElement('option');
      opt.value = '__new__';
      opt.textContent = '+ Create new group…';
      select.appendChild(opt);
    }
    select.dataset.prevValue = select.value;
    ensureRow(select);
  });

  document.addEventListener('change', function (event) {
    const select = event.target.closest('select[data-group-create]');
    if (!select) return;
    if (select.value === '__new__') {
      openRow(select);
      return;
    }
    const row = rows.get(select);
    if (row) row.hidden = true;
    select.dataset.prevValue = select.value;
  });

  document.addEventListener('submit', function (event) {
    const form = event.target;
    if (!form || !form.querySelectorAll) return;
    const pending = Array.from(form.querySelectorAll('select[data-group-create]')).find(s => s.value === '__new__');
    if (!pending) return;
    event.preventDefault();
    openRow(pending);
  }, true);
})();
