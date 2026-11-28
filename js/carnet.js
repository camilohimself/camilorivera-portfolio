/* A visitor's own sequence of works, kept only in this browser. */
(() => {
  'use strict';
  const key = 'cr-visitor-notebook-v1';
  const limit = 50;
  const root = document.documentElement;
  const validSlug = value => typeof value === 'string' && /^[a-z0-9][a-z0-9-]{0,79}$/.test(value);
  const clean = value => Array.isArray(value) ? [...new Set(value.filter(validSlug))].slice(0, limit) : [];
  const same = (a, b) => a.length === b.length && a.every((id, index) => id === b[index]);
  const english = () => root.lang.startsWith('en');
  const text = (fr, en) => english() ? en : fr;
  let storage = null;
  // « Ne rien garder » (panneau de confidentialité) : le carnet ne vit que dans l’onglet, comme les réglages.
  const tabOnly = () => { try { return window.localStorage.getItem('cr-notice') === 'rien'; } catch { return false; } };
  const pickStore = () => tabOnly() ? window.sessionStorage : window.localStorage;
  let persistent = false;
  let chosen = [];
  let lastNotice = null;
  let viewerWork = '';

  function parse(raw) {
    if (!raw) return [];
    try {
      const data = JSON.parse(raw);
      return data?.version === 1 ? clean(data.ids) : [];
    } catch { return []; }
  }

  // The small probe also catches browsers that allow reads but refuse writes.
  try {
    storage = pickStore();
    chosen = parse(storage.getItem(key));
    const probe = key + '-probe';
    storage.setItem(probe, '1');
    storage.removeItem(probe);
    persistent = true;
  } catch { persistent = false; }

  function storageNote() {
    if (persistent && tabOnly()) return text('Conservé le temps de cet onglet.', 'Kept for as long as this tab.');
    return persistent ? text('Conservé dans ce navigateur.', 'Kept in this browser.') :
      text('Disponible sur cette page seulement : ce navigateur ne permet pas de conserver le carnet.',
        'Available on this page only: this browser cannot keep the notebook.');
  }

  function notice(reason) {
    const message = reason === 'add' ? text('L’œuvre est dans votre carnet.', 'The work is in your notebook.') :
      reason === 'remove' ? text('L’œuvre a quitté votre carnet.', 'The work was removed from your notebook.') :
      reason === 'limit' ? text('Votre carnet contient déjà 50 œuvres.', 'Your notebook already holds 50 works.') :
      text('Votre carnet a été mis à jour.', 'Your notebook has been updated.');
    return persistent ? message : message + ' ' + storageNote();
  }

  function announce(reason) {
    const targets = [...document.querySelectorAll('#carnet-feedback, #artwork-carnet-feedback')];
    const activeDialog = document.querySelector('dialog[open]');
    const target = activeDialog?.querySelector('#artwork-carnet-feedback') || document.getElementById('carnet-feedback');
    const message = notice(reason);
    lastNotice = target ? {reason, target, message} : null;
    targets.forEach(node => {
      node.textContent = node === target ? message : '';
      node.hidden = node !== target;
      delete node.dataset.carnetWarning;
      if (node === target && !persistent) node.dataset.carnetWarning = 'true';
    });
  }

  function refresh() {
    const nextWork = document.getElementById('artwork-save')?.dataset.carnetWork || '';
    if (nextWork !== viewerWork) {
      viewerWork = nextWork;
      const feedback = document.getElementById('artwork-carnet-feedback');
      if (feedback) {
        feedback.textContent = '';
        feedback.hidden = true;
        delete feedback.dataset.carnetWarning;
      }
      if (lastNotice?.target === feedback) lastNotice = null;
    }
    document.querySelectorAll('button[data-carnet-work]').forEach(button => {
      const slug = button.dataset.carnetWork;
      const valid = validSlug(slug);
      button.hidden = !valid;
      if (!valid) return;
      const saved = chosen.includes(slug);
      button.setAttribute('aria-pressed', String(saved));
      button.setAttribute('aria-label', saved ?
        text('Dans votre carnet — retirer cette œuvre', 'In your notebook — remove this work') :
        text('Retenir l’œuvre dans votre carnet', 'Keep this work in your notebook'));
      const label = button.querySelector('[data-carnet-label]') || button;
      label.textContent = saved ? text('Dans votre carnet', 'In your notebook') : text('Retenir l’œuvre', 'Keep this work');
    });
    const openSaved = document.getElementById('artwork-open-notebook');
    if (openSaved) openSaved.hidden = !persistent || !nextWork || !chosen.includes(nextWork);
    document.querySelectorAll('[data-carnet-count]').forEach(node => { node.textContent = String(chosen.length); });
    document.querySelectorAll('[data-carnet-storage-note]').forEach(node => { node.textContent = storageNote(); });
    if (persistent) document.querySelectorAll('[data-carnet-warning]').forEach(node => { delete node.dataset.carnetWarning; });
  }

  function emit(reason) {
    refresh();
    document.dispatchEvent(new CustomEvent('crcarnetchange', {
      detail: {ids: [...chosen], persistent, reason}
    }));
  }

  function readLatest() {
    // Failed writes stay in memory for this page; don't replace them with the
    // old persisted state on the visitor's next click.
    if (!persistent || !storage) return;
    try { storage = pickStore(); chosen = parse(storage.getItem(key)); }
    catch { persistent = false; }
  }

  function commit(ids, reason, announceChange = true) {
    const next = clean(ids);
    const changed = !same(next, chosen);
    chosen = next;
    try {
      storage = pickStore();
      storage.setItem(key, JSON.stringify({version: 1, ids: chosen}));
      persistent = true;
    } catch { persistent = false; }
    emit(reason);
    if (announceChange) announce(reason);
    return {ids: [...chosen], persistent, changed};
  }

  const api = {
    ids: () => [...chosen],
    has: slug => chosen.includes(slug),
    get persistent() { return persistent; },
    refresh,
    toggle(slug) {
      if (!validSlug(slug)) return {ids: [...chosen], persistent, changed: false, saved: false};
      readLatest();
      const saved = chosen.includes(slug);
      if (!saved && chosen.length >= limit) {
        refresh();
        announce('limit');
        return {ids: [...chosen], persistent, changed: false, saved: false};
      }
      const result = commit(saved ? chosen.filter(id => id !== slug) : [...chosen, slug], saved ? 'remove' : 'add');
      return {...result, saved: !saved};
    },
    replace(ids, options = {}) {
      const reason = typeof options?.reason === 'string' ? options.reason : 'replace';
      return commit(ids, reason, options?.announce !== false);
    }
  };
  window.CamiloCarnet = api;

  document.addEventListener('click', event => {
    const button = event.target.closest('button[data-carnet-work]');
    if (!button || button.disabled || button.hidden || !validSlug(button.dataset.carnetWork)) return;
    api.toggle(button.dataset.carnetWork);
  });
  window.addEventListener('storage', event => {
    if (event.key !== null && event.key !== key) return;
    if (event.storageArea && storage && event.storageArea !== storage) return;
    chosen = event.key === null ? [] : parse(event.newValue);
    lastNotice = null;
    emit('storage');
  });
  function resync() {
    const before = [...chosen];
    readLatest();
    if (!same(before, chosen)) emit('storage');
    else refresh();
  }
  window.addEventListener('pageshow', resync);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) resync(); });
  function translate() {
    refresh();
    if (lastNotice && lastNotice.target.textContent === lastNotice.message) {
      lastNotice.message = notice(lastNotice.reason);
      lastNotice.target.textContent = lastNotice.message;
    }
  }
  document.addEventListener('crlanguage', translate);
  new MutationObserver(translate).observe(root, {attributes: true, attributeFilter: ['lang']});
  refresh();
})();
