/* A visitor's chosen works, shown in the order they decide to keep them. */
(() => {
  'use strict';
  const root = document.documentElement;
  const notebook = window.CamiloCarnet;
  const works = document.getElementById('carnet-works');
  if (!works || !notebook) return;

  const site = new URL(`${root.dataset.siteRoot || '.'}/`, document.baseURI);
  const status = document.getElementById('carnet-status');
  const retry = document.getElementById('carnet-retry');
  const empty = document.getElementById('carnet-empty');
  const hanging = document.getElementById('carnet-hanging');
  const summary = document.getElementById('carnet-summary');
  const actions = document.getElementById('carnet-actions');
  const reverse = document.getElementById('carnet-reverse');
  const print = document.getElementById('carnet-print');
  const undo = document.getElementById('carnet-undo');
  const undoText = undo?.querySelector('[data-carnet-undo-text]');
  const undoButton = undo?.querySelector('[data-carnet-undo]');
  const cards = new Map();
  let catalogue = new Map();
  let loadState = 'loading';
  let ownChange = false;
  let pendingFocus = null;
  let lastRemoval = null;
  let printing = false;
  let loading = false;

  const english = () => root.lang.startsWith('en');
  const text = (fr, en) => english() ? en : fr;
  const ids = () => notebook.ids().filter(id => catalogue.has(id));
  const title = item => item.title || text('Œuvre', 'Artwork');
  const medium = item => english()
    ? ({'Huile sur toile': 'Oil on canvas', 'Encre de Chine': 'India ink'}[item.technique] || item.technique || '')
    : item.technique || '';

  function rememberFocus() {
    const focused = document.activeElement;
    const card = focused?.closest('.carnet-piece');
    return card && works.contains(card)
      ? {slug: card.dataset.slug, action: focused.dataset.carnetAction || 'title'}
      : null;
  }

  function restoreFocus(target) {
    if (!target) return;
    if (target.empty) {
      empty?.querySelector('a[href]')?.focus({preventScroll: true});
      return;
    }
    const card = cards.get(target.slug);
    if (!card?.isConnected) return;
    const control = card.querySelector(`[data-carnet-action="${target.action}"]`);
    const destination = control && !control.hidden ? control : card.querySelector('.carnet-piece-title');
    destination?.focus({preventScroll: true});
    if (target.reveal) {
      const calm = matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('motion-reduced');
      card.scrollIntoView({block: 'start', behavior: calm ? 'instant' : 'smooth'});
    }
  }

  function createCard(item) {
    const card = document.createElement('article');
    card.className = 'carnet-piece';
    card.dataset.slug = item.slug;
    card.id = `carnet-piece-${item.slug}`;
    card.setAttribute('aria-labelledby', `${card.id}-title`);
    const figure = document.createElement('figure');
    figure.className = 'carnet-piece-visual';
    const link = document.createElement('a');
    link.className = 'carnet-piece-link';
    link.dataset.carnetAction = 'view';
    const destination = new URL('oeuvres/', site);
    destination.searchParams.set('collection', item.category);
    destination.hash = `oeuvre/${item.slug}`;
    link.href = destination.href;
    const image = document.createElement('img');
    image.decoding = 'async';
    const original = new URL(`images/${item.category}/${item.file}`, site).href;
    const stem = original.replace(/\.webp$/, '');
    const dimensions = typeof DIMS !== 'undefined' ? DIMS[`${item.category}/${item.file}`] : null;
    const variants = [480, 800].map(width => `${stem}-${width}.webp ${width}w`);
    if (dimensions?.[0] && dimensions?.[1]) {
      image.width = dimensions[0];
      image.height = dimensions[1];
      if (dimensions[0] > 800) variants.push(`${original} ${dimensions[0]}w`);
    }
    const ratio = dimensions?.[0] && dimensions?.[1] ? dimensions[0] / dimensions[1] : 1;
    card.dataset.format = ratio > 1.35 ? 'landscape' : ratio < .86 ? 'portrait' : 'square';
    image.srcset = variants.join(', ');
    image.src = `${stem}-800.webp`;
    link.append(image);
    figure.append(link);

    const caption = document.createElement('div');
    caption.className = 'carnet-piece-caption';
    const number = document.createElement('span');
    number.className = 'carnet-piece-number';
    number.setAttribute('aria-hidden', 'true');
    const heading = document.createElement('h2');
    heading.id = `${card.id}-title`;
    heading.className = 'carnet-piece-title';
    heading.tabIndex = -1;
    const technique = document.createElement('p');
    technique.className = 'carnet-piece-medium';
    const controls = document.createElement('div');
    controls.className = 'carnet-piece-controls';
    const first = document.createElement('button');
    first.className = 'carnet-first';
    first.type = 'button';
    first.dataset.carnetAction = 'first';
    const remove = document.createElement('button');
    remove.className = 'carnet-remove';
    remove.type = 'button';
    remove.dataset.carnetAction = 'remove';
    controls.append(first, remove);
    caption.append(number, heading, technique, controls);
    card.append(figure, caption);
    return card;
  }

  function updateCard(card, item, index) {
    const name = title(item);
    card.dataset.index = String(index);
    card.classList.toggle('is-opening', index === 0);
    card.querySelector('.carnet-piece-number').textContent = String(index + 1).padStart(2, '0');
    card.querySelector('.carnet-piece-title').textContent = name;
    card.querySelector('.carnet-piece-medium').textContent = medium(item);
    card.querySelector('.carnet-piece-link').setAttribute('aria-label', text('Voir l’œuvre entière — ', 'View the full work — ') + name);
    const image = card.querySelector('img');
    image.alt = name;
    image.loading = index < 2 ? 'eager' : 'lazy';
    image.sizes = index === 0 || card.dataset.format === 'landscape'
      ? '92vw' : '(max-width: 700px) 90vw, 44vw';
    const first = card.querySelector('.carnet-first');
    first.hidden = index === 0;
    first.textContent = text('Placer en ouverture', 'Place first');
    first.setAttribute('aria-label', text('Placer en ouverture — ', 'Place first — ') + name);
    const remove = card.querySelector('.carnet-remove');
    remove.textContent = text('Retirer', 'Remove');
    remove.setAttribute('aria-label', text('Retirer du carnet — ', 'Remove from the notebook — ') + name);
  }

  function render() {
    const focus = pendingFocus || rememberFocus();
    if (loadState === 'ready') pendingFocus = null;
    const selected = loadState === 'ready' ? ids() : [];
    const count = selected.length;
    const hasSaved = notebook.ids().length > 0;
    if (empty) empty.hidden = loadState === 'ready' ? count > 0 : hasSaved;
    if (hanging) hanging.hidden = loadState !== 'ready' || count === 0;
    if (actions) actions.hidden = loadState !== 'ready' || count === 0;
    if (reverse) {
      reverse.hidden = count < 2;
      reverse.textContent = text('Inverser l’ordre', 'Reverse the order');
    }
    if (print) {
      print.disabled = printing;
      print.textContent = printing
        ? text('Préparation…', 'Preparing…')
        : text('Imprimer le carnet', 'Print the notebook');
    }
    if (retry) {
      retry.hidden = loadState !== 'error';
      retry.textContent = text('Réessayer', 'Try again');
    }
    if (summary) summary.textContent = count
      ? text(`${count} œuvre${count > 1 ? 's' : ''} retenue${count > 1 ? 's' : ''}`, `${count} ${count === 1 ? 'work' : 'works'} kept`)
      : loadState === 'loading' && hasSaved
        ? text('Ouverture de votre carnet…', 'Opening your notebook…')
        : text('Votre carnet commence par une œuvre.', 'Your notebook begins with one work.');
    if (status) status.textContent = loadState === 'loading'
      ? text('Chargement des œuvres…', 'Loading the works…')
      : loadState === 'error'
        ? notebook.persistent
          ? text('Les œuvres n’ont pas pu être chargées. Vos choix restent conservés. Réessayez pour ouvrir le carnet.', 'The works could not load. Your choices are still kept. Try again to open the notebook.')
          : text('Les œuvres n’ont pas pu être chargées. Vos choix sont disponibles sur cette page seulement. Réessayez pour ouvrir le carnet.', 'The works could not load. Your choices are available on this page only. Try again to open the notebook.')
        : '';
    if (undo) undo.hidden = !lastRemoval || loadState !== 'ready';
    if (undoText && lastRemoval) undoText.textContent = text(`${lastRemoval.title} retirée du carnet.`, `${lastRemoval.title} removed from the notebook.`);
    if (undoButton) undoButton.textContent = text('Annuler', 'Undo');

    if (loadState === 'ready') {
      const fragment = document.createDocumentFragment();
      selected.forEach((slug, index) => {
        const item = catalogue.get(slug);
        if (!cards.has(slug)) cards.set(slug, createCard(item));
        const card = cards.get(slug);
        updateCard(card, item, index);
        fragment.append(card);
      });
      works.replaceChildren(fragment);
      notebook.refresh?.();
      restoreFocus(focus);
    }
  }

  function change(next, reason, focus) {
    ownChange = true;
    pendingFocus = focus || null;
    try {
      notebook.replace(next, {reason});
    } finally {
      ownChange = false;
    }
  }

  // Reordering visible works leaves unknown or temporarily unpublished IDs alone.
  function reordered(visible) {
    let index = 0;
    return notebook.ids().map(id => catalogue.has(id) ? visible[index++] : id);
  }

  works.addEventListener('click', event => {
    const button = event.target.closest('button[data-carnet-action]');
    const card = button?.closest('.carnet-piece');
    if (!card || !works.contains(card)) return;
    const slug = card.dataset.slug;
    const item = catalogue.get(slug);
    if (!item) return;
    const before = notebook.ids();
    if (button.dataset.carnetAction === 'remove') {
      const selected = ids();
      const index = selected.indexOf(slug);
      const remaining = selected.filter(id => id !== slug);
      lastRemoval = {slug, title: title(item), before, after: before.filter(id => id !== slug)};
      const nextFocus = remaining.length
        ? {slug: remaining[Math.min(index, remaining.length - 1)], action: 'remove'} : {empty: true};
      change(lastRemoval.after, 'remove', nextFocus);
    } else if (button.dataset.carnetAction === 'first') {
      lastRemoval = null;
      change(reordered([slug, ...ids().filter(id => id !== slug)]), 'reorder', {slug, action: 'title', reveal: true});
    }
  });

  undoButton?.addEventListener('click', () => {
    if (!lastRemoval) return;
    const removal = lastRemoval;
    const current = notebook.ids();
    // Never replace later choices with an old snapshot, including another tab's.
    if (current.join('\n') !== removal.after.join('\n')) {
      lastRemoval = null;
      render();
      return;
    }
    lastRemoval = null;
    change(removal.before, 'undo', {slug: removal.slug, action: 'title'});
  });

  reverse?.addEventListener('click', () => {
    if (loadState !== 'ready' || ids().length < 2) return;
    lastRemoval = null;
    change(reordered(ids().reverse()), 'reorder');
  });

  print?.addEventListener('click', async () => {
    if (printing || loadState !== 'ready' || !ids().length) return;
    printing = true;
    render();
    let timeout;
    try {
      const ready = Promise.allSettled([...works.querySelectorAll('img')].map(image => {
        image.loading = 'eager';
        return image.decode();
      }));
      // Eagerly load every selected image, without leaving print blocked offline.
      await Promise.race([ready, new Promise(resolve => { timeout = setTimeout(resolve, 8000); })]);
      window.print();
    } finally {
      clearTimeout(timeout);
      printing = false;
      render();
    }
  });

  async function load() {
    if (loading) return;
    loading = true;
    loadState = 'loading';
    if (retry) retry.disabled = true;
    render();
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(new URL('works.json', site), {signal: controller.signal});
      if (!response.ok) throw new Error('Catalogue unavailable');
      const data = await response.json();
      // Only a complete, well-formed inventory may retire saved references.
      if (!Array.isArray(data) || !data.length || data.some(item => !item
        || typeof item.slug !== 'string' || typeof item.file !== 'string'
        || !['paintings', 'encres', 'shooting'].includes(item.category))
        || new Set(data.map(item => item.slug)).size !== data.length) throw new Error('Invalid catalogue');
      catalogue = new Map(data.filter(item => item.published !== false
        && ['paintings', 'encres'].includes(item.category)).map(item => [item.slug, item]));
      loadState = 'ready';
      const chosen = notebook.ids();
      const eligible = chosen.filter(id => catalogue.has(id));
      if (eligible.length !== chosen.length) notebook.replace(eligible, {reason: 'catalogue', announce: false});
    } catch (_) {
      loadState = 'error';
    } finally {
      clearTimeout(timeout);
      loading = false;
      if (retry) retry.disabled = false;
      render();
    }
  }

  document.addEventListener('crcarnetchange', event => {
    if (!ownChange) lastRemoval = null;
    const source = document.activeElement?.closest('button[data-carnet-work]');
    if (event.detail?.reason === 'add' && source && empty?.contains(source)) {
      pendingFocus = {slug: source.dataset.carnetWork, action: 'title', reveal: true};
    }
    render();
  });
  document.addEventListener('crlanguage', render);
  new MutationObserver(render).observe(root, {attributes: true, attributeFilter: ['lang']});
  retry?.addEventListener('click', load);
  root.classList.add('carnet-ready');
  load();
})();
