(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const storageKey = 'cr-curation-v1';
  const grid = $('works');
  const viewer = $('viewer');
  const review = $('review-dialog');
  const blank = () => ({ version: 1, removed: [], featured: [], updatedAt: null, confirmedAt: null });
  let works = [];
  let choices = blank();
  let category = 'all';
  let view = 'overview';
  let undoStack = [];
  let viewerItems = [];
  let viewerIndex = 0;
  let returnFocus = null;
  let savedScroll = 0;
  let serverAvailable = false;
  let localAvailable = true;
  let saveQueue = Promise.resolve();
  let revision = 0;
  let ready = false;
  let pointerStart = null;

  const imagePath = (work, width) => {
    const file = `${work.category}/${work.file.replace(/\.webp$/, width ? `-${width}.webp` : '.webp')}`;
    return window.CR_SELECTION_IMAGES?.[file] || `../images/${work.category}/${encodeURIComponent(file.slice(work.category.length + 1))}`;
  };
  const dims = work => typeof DIMS !== 'undefined' ? DIMS[`${work.category}/${work.file}`] || [1200, 1200] : [1200, 1200];
  const removed = slug => choices.removed.includes(slug);
  const featured = slug => choices.featured.includes(slug);
  const plural = (count, single, many = `${single}s`) => `${count} ${count === 1 ? single : many}`;
  const announce = message => { $('announcement').textContent = message; };
  const clone = value => JSON.parse(JSON.stringify(value));
  const sizes = () => view === 'large'
    ? '(max-width: 600px) 90vw, 46vw'
    : '(max-width: 850px) 45vw, (max-width: 1150px) 30vw, (min-width: 1800px) 18vw, 23vw';

  function normalize(value) {
    if (!value || value.version !== 1 || !Array.isArray(value.removed) || !Array.isArray(value.featured)) return blank();
    const known = new Set(works.map(work => work.slug));
    const result = blank();
    result.removed = [...new Set(value.removed)].filter(slug => known.has(slug));
    result.featured = [...new Set(value.featured)].filter(slug => known.has(slug) && !result.removed.includes(slug));
    result.pendingSync = value.pendingSync === true;
    for (const key of ['updatedAt', 'confirmedAt']) result[key] = typeof value[key] === 'string' && Number.isFinite(Date.parse(value[key])) ? value[key] : null;
    return result;
  }

  function readLocal() {
    try { return normalize(JSON.parse(localStorage.getItem(storageKey))); }
    catch (_) { localAvailable = false; return blank(); }
  }

  function writeLocal() {
    try { localStorage.setItem(storageKey, JSON.stringify(choices)); localAvailable = true; }
    catch (_) { localAvailable = false; }
  }

  function localMessage() {
    return localAvailable ? 'Choix enregistrés dans ce navigateur.' : 'Sauvegarde indisponible. Exporte tes choix.';
  }

  // Serialize snapshots: a slow earlier request must never overwrite a later choice.
  function save(confirmed = false) {
    choices.pendingSync = true;
    writeLocal();
    const snapshot = clone(choices);
    const capturedRevision = revision;
    $('save-status').textContent = serverAvailable ? 'Enregistrement…' : localMessage();
    saveQueue = saveQueue.catch(() => false).then(async () => {
      if (!serverAvailable) return false;
      try {
        const response = await fetch('/api/selection', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ version: 1, removed: snapshot.removed, featured: snapshot.featured, confirmed }),
          signal: AbortSignal.timeout(7000)
        });
        if (!response.ok) throw new Error('save');
        const result = normalize(await response.json());
        if (capturedRevision === revision) {
          choices.updatedAt = result.updatedAt;
          choices.confirmedAt = result.confirmedAt;
          choices.pendingSync = false;
          writeLocal();
          $('save-status').textContent = confirmed ? 'Sélection validée.' : 'Choix enregistrés.';
        }
        return true;
      } catch (_) {
        if (capturedRevision === revision) $('save-status').textContent = `${localMessage()} Export disponible.`;
        return false;
      }
    });
    return saveQueue;
  }

  function visibleWorks() {
    const query = $('search').value.trim().toLocaleLowerCase('fr');
    const filter = $('choice-filter').value;
    return works.filter(work =>
      (category === 'all' || category === work.category) &&
      (!query || work.title.toLocaleLowerCase('fr').includes(query) || work.slug.includes(query)) &&
      (filter === 'all' || filter === 'removed' && removed(work.slug) || filter === 'featured' && featured(work.slug) || filter === 'kept' && !removed(work.slug))
    );
  }

  function responsiveImage(work) {
    const img = document.createElement('img');
    const [width, height] = dims(work);
    img.src = imagePath(work, width > 480 ? 480 : null);
    img.srcset = [480, 800].filter(size => size < width).map(size => `${imagePath(work, size)} ${size}w`).concat(`${imagePath(work)} ${width}w`).join(', ');
    img.sizes = sizes();
    img.width = width;
    img.height = height;
    img.alt = work.title;
    img.loading = 'lazy';
    img.decoding = 'async';
    return img;
  }

  function makeCard(work) {
    const card = document.createElement('article');
    card.className = 'work';
    card.dataset.slug = work.slug;
    const open = document.createElement('button');
    open.type = 'button';
    open.className = 'image-open';
    open.dataset.open = work.slug;
    open.setAttribute('aria-label', `Regarder ${work.title} en grand`);
    open.append(responsiveImage(work));
    const badge = document.createElement('span');
    badge.className = 'work-badge';
    open.append(badge);
    const caption = document.createElement('div');
    caption.className = 'work-caption';
    const title = document.createElement('h2');
    title.textContent = work.title;
    const technique = document.createElement('p');
    technique.textContent = work.technique;
    caption.append(title, technique);
    const decisions = document.createElement('div');
    decisions.className = 'work-decisions';
    const label = document.createElement('label');
    label.className = 'remove-control';
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.dataset.remove = work.slug;
    checkbox.setAttribute('aria-label', `Retirer ${work.title} du portfolio`);
    const labelText = document.createElement('span');
    labelText.textContent = 'Retirer';
    label.append(checkbox, labelText);
    const star = document.createElement('button');
    star.type = 'button';
    star.className = 'feature-control';
    star.dataset.feature = work.slug;
    star.setAttribute('aria-label', `Mettre ${work.title} en avant`);
    const symbol = document.createElement('span');
    symbol.className = 'star';
    symbol.setAttribute('aria-hidden', 'true');
    star.append(symbol, 'En avant');
    decisions.append(label, star);
    card.append(open, caption, decisions);
    updateCard(card);
    return card;
  }

  function updateCard(card) {
    const slug = card.dataset.slug;
    card.classList.toggle('is-removed', removed(slug));
    card.classList.toggle('is-featured', featured(slug));
    card.querySelector('input').checked = removed(slug);
    card.querySelector('[data-feature]').setAttribute('aria-pressed', String(featured(slug)));
    card.querySelector('.star').textContent = featured(slug) ? '★' : '☆';
    const badge = card.querySelector('.work-badge');
    badge.hidden = !removed(slug) && !featured(slug);
    badge.textContent = removed(slug) ? 'À retirer' : '★ En avant';
  }

  function renderGrid() {
    const list = visibleWorks();
    grid.replaceChildren(...list.map(makeCard));
    grid.setAttribute('aria-busy', 'false');
    $('empty').hidden = list.length > 0 || !ready;
    $('results-status').textContent = `${plural(list.length, 'œuvre')} affichée${list.length === 1 ? '' : 's'} sur ${works.length}`;
  }

  function updateSummary() {
    $('kept-count').textContent = works.length - choices.removed.length;
    $('removed-count').textContent = choices.removed.length;
    $('featured-count').textContent = choices.featured.length;
    $('selection-summary').textContent = choices.removed.length ? `${plural(choices.removed.length, 'œuvre')} à retirer, ${choices.featured.length} en avant.` : `${choices.featured.length} en avant. Aucune œuvre à retirer.`;
    $('undo').disabled = undoStack.length === 0;
    $('review').disabled = !ready;
  }

  function applyChoice(slug, type) {
    if (!works.some(work => work.slug === slug)) return;
    undoStack.push(clone(choices));
    if (undoStack.length > 100) undoStack.shift();
    const key = type === 'removed' ? 'removed' : 'featured';
    const opposite = key === 'removed' ? 'featured' : 'removed';
    if (choices[key].includes(slug)) choices[key] = choices[key].filter(value => value !== slug);
    else { choices[key].push(slug); choices[opposite] = choices[opposite].filter(value => value !== slug); }
    changed(slug);
    const work = works.find(item => item.slug === slug);
    announce(`${work.title} : ${removed(slug) ? 'à retirer' : featured(slug) ? 'à mettre en avant' : 'conservée'}.`);
  }

  function changed(slug) {
    revision++;
    choices.updatedAt = new Date().toISOString();
    choices.confirmedAt = null;
    const focused = document.activeElement;
    const oldCards = [...grid.children];
    const oldIndex = oldCards.findIndex(card => card.contains(focused));
    if ($('choice-filter').value === 'all') [...grid.children].forEach(updateCard);
    else {
      renderGrid();
      if (oldIndex >= 0 && !viewer.open && !review.open) {
        const target = grid.children[Math.min(oldIndex, grid.children.length - 1)];
        (target?.querySelector('input') || $('choice-filter')).focus({ preventScroll: true });
      }
    }
    updateSummary();
    if (viewer.open) updateViewerControls();
    if (review.open) renderReview();
    save();
  }

  function openDialog(dialog, focus) {
    returnFocus = document.activeElement;
    savedScroll = window.scrollY;
    document.body.classList.add('has-dialog');
    dialog.showModal();
    focus.focus({ preventScroll: true });
  }

  function closeDialog(dialog) { dialog.close(); }
  [viewer, review].forEach(dialog => dialog.addEventListener('close', () => {
    document.body.classList.remove('has-dialog');
    window.scrollTo({ top: savedScroll, behavior: 'instant' });
    const fallback = dialog === viewer ? grid.querySelector('button') || $('choice-filter') : $('review');
    (returnFocus?.isConnected ? returnFocus : fallback)?.focus({ preventScroll: true });
  }));

  function updateViewerControls() {
    const work = viewerItems[viewerIndex];
    $('viewer-remove').checked = removed(work.slug);
    $('viewer-remove').setAttribute('aria-label', `Retirer ${work.title} du portfolio`);
    $('viewer-feature').setAttribute('aria-pressed', String(featured(work.slug)));
    $('viewer-feature').setAttribute('aria-label', `Mettre ${work.title} en avant`);
    $('viewer-feature').querySelector('.star').textContent = featured(work.slug) ? '★' : '☆';
  }

  function renderViewer() {
    const work = viewerItems[viewerIndex];
    $('viewer-title').textContent = work.title;
    $('viewer-technique').textContent = [work.technique, work.dimensions, work.year].filter(Boolean).join(' · ');
    $('viewer-position').textContent = `${viewerIndex + 1} / ${viewerItems.length}`;
    $('viewer-image-error').hidden = true;
    $('viewer-image').alt = work.title;
    $('viewer-image').src = imagePath(work);
    $('viewer-prev').disabled = viewerIndex === 0;
    $('viewer-next').disabled = viewerIndex === viewerItems.length - 1;
    updateViewerControls();
    const neighbor = viewerItems[viewerIndex + 1];
    if (neighbor) { const preload = new Image(); preload.src = imagePath(neighbor); }
  }

  function step(direction) {
    const index = viewerIndex + direction;
    if (index < 0 || index >= viewerItems.length) return;
    viewerIndex = index;
    renderViewer();
  }

  function renderReview() {
    $('selection-text').hidden = true;
    $('copy-status').textContent = '';
    $('review-summary').textContent = `${works.length - choices.removed.length} œuvres conservées, ${choices.removed.length} à retirer et ${choices.featured.length} à mettre en avant.`;
    for (const type of ['removed', 'featured']) {
      const list = $(`review-${type}`);
      const fragment = document.createDocumentFragment();
      works.filter(work => choices[type].includes(work.slug)).forEach(work => {
        const row = document.createElement('div');
        row.className = 'review-item';
        const img = document.createElement('img');
        img.src = imagePath(work, dims(work)[0] > 480 ? 480 : null);
        img.alt = '';
        img.loading = 'lazy';
        const label = document.createElement('span');
        label.textContent = work.title;
        const undo = document.createElement('button');
        undo.type = 'button';
        undo.textContent = '×';
        undo.setAttribute('aria-label', `Annuler le choix pour ${work.title}`);
        undo.addEventListener('click', () => { applyChoice(work.slug, type); $('review-close').focus({ preventScroll: true }); });
        row.append(img, label, undo);
        fragment.append(row);
      });
      if (!fragment.childNodes.length) { const p = document.createElement('p'); p.textContent = type === 'removed' ? 'Aucune œuvre à retirer.' : 'Aucune œuvre marquée pour le moment.'; fragment.append(p); }
      list.replaceChildren(fragment);
    }
    $('confirmation-status').textContent = choices.confirmedAt
      ? choices.pendingSync ? 'Sélection validée. Copie tes choix et colle-les dans la conversation pour la suite.' : 'Sélection validée. Tu peux maintenant revenir dans la conversation.'
      : serverAvailable ? 'Valider enregistre cette sélection sans supprimer les images.' : 'Valide tes choix, puis copie-les dans la conversation. Aucun fichier à télécharger.';
    $('confirm').textContent = choices.confirmedAt ? 'Sélection validée' : 'Valider ma sélection';
    $('confirm').disabled = Boolean(choices.confirmedAt);
  }

  function selectionText() {
    const lines = ['Sélection de Camilo Rivera', choices.confirmedAt ? 'Sélection validée.' : 'Sélection en cours, non encore validée.', '', 'À retirer du portfolio :'];
    for (const [key, title] of [['removed', 'À retirer du portfolio :'], ['featured', 'À mettre en avant :']]) {
      if (key === 'featured') lines.push('', title);
      const selected = works.filter(work => choices[key].includes(work.slug));
      lines.push(...(selected.length ? selected.map(work => `- ${work.title} [${work.slug}]`) : ['Aucune œuvre.']));
    }
    lines.push('', `Œuvres conservées : ${works.length - choices.removed.length}. Toutes les œuvres non listées à retirer sont conservées, y compris celles mises en avant.`);
    return lines.join('\n');
  }

  async function copySelection() {
    const text = selectionText();
    const copiedRevision = revision;
    try {
      if (!navigator.clipboard?.writeText) throw new Error('clipboard-unavailable');
      await navigator.clipboard.writeText(text);
      if (copiedRevision !== revision) {
        $('copy-status').textContent = 'Les choix ont changé pendant la copie. Copie à nouveau la sélection.';
        return;
      }
      $('copy-status').textContent = 'Sélection copiée. Reviens dans notre conversation et colle-la.';
      $('selection-text').hidden = true;
    } catch (_) {
      const field = $('selection-text');
      field.value = selectionText();
      field.hidden = false;
      $('copy-status').textContent = 'La copie automatique est indisponible. Copie le texte sélectionné ci-dessous, puis colle-le dans notre conversation.';
      field.focus();
      field.select();
      field.setSelectionRange(0, field.value.length);
    }
  }

  function exportChoices() {
    const payload = { ...choices, artist: 'Camilo Rivera', kept: works.filter(work => !removed(work.slug)).map(work => work.slug), works: works.filter(work => removed(work.slug) || featured(work.slug)).map(work => ({ slug: work.slug, title: work.title, category: work.category, choice: removed(work.slug) ? 'remove' : 'feature' })) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'camilo-rivera-selection.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  async function init() {
    $('load-error').hidden = true;
    grid.setAttribute('aria-busy', 'true');
    $('results-status').textContent = 'Chargement des œuvres…';
    try {
      if (location.protocol === 'file:' || window.CR_SELECTION_STANDALONE) works = window.CR_SELECTION_CATALOGUE || [];
      else {
        const response = await fetch('../works.json');
        if (!response.ok) throw new Error('catalogue');
        works = (await response.json()).filter(work => ['paintings', 'encres'].includes(work.category));
      }
      if (!works.length) throw new Error('empty');
      choices = readLocal();
      try {
        if (location.protocol === 'file:' || window.CR_SELECTION_STANDALONE) throw new Error('local-file');
        const server = await fetch('/api/selection', { signal: AbortSignal.timeout(2500), cache: 'no-store' });
        if (server.ok && server.headers.get('content-type')?.includes('application/json')) {
          const saved = normalize(await server.json());
          serverAvailable = true;
          if (!choices.pendingSync && (Date.parse(saved.updatedAt) || 0) >= (Date.parse(choices.updatedAt) || 0)) choices = saved;
          else await save(Boolean(choices.confirmedAt));
        }
      } catch (_) { /* Static hosting retains browser persistence and JSON export. */ }
      writeLocal();
      $('save-status').textContent = choices.confirmedAt ? 'Sélection validée.' : serverAvailable ? 'Tes choix sont enregistrés automatiquement.' : localMessage();
      document.querySelectorAll('[data-count]').forEach(el => { el.textContent = works.filter(work => el.dataset.count === 'all' || work.category === el.dataset.count).length; });
      ready = true;
      renderGrid();
      updateSummary();
    } catch (_) {
      grid.setAttribute('aria-busy', 'false');
      $('results-status').textContent = 'Catalogue indisponible.';
      $('load-error').hidden = false;
    }
  }

  grid.addEventListener('click', event => {
    const open = event.target.closest('[data-open]');
    if (open) {
      viewerItems = visibleWorks();
      viewerIndex = viewerItems.findIndex(work => work.slug === open.dataset.open);
      renderViewer();
      openDialog(viewer, $('viewer-close'));
    }
    const star = event.target.closest('[data-feature]');
    if (star) applyChoice(star.dataset.feature, 'featured');
  });
  grid.addEventListener('change', event => { if (event.target.matches('[data-remove]')) applyChoice(event.target.dataset.remove, 'removed'); });
  document.querySelectorAll('[data-category]').forEach(button => button.addEventListener('click', () => {
    category = button.dataset.category;
    document.querySelectorAll('[data-category]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    renderGrid();
    if (window.scrollY > $('toolbar').offsetTop) $('toolbar').scrollIntoView({ block: 'start', behavior: 'instant' });
  }));
  document.querySelectorAll('[data-view]').forEach(button => { if (button.tagName !== 'BUTTON') return; button.addEventListener('click', () => {
    view = button.dataset.view;
    grid.dataset.view = view;
    document.querySelectorAll('button[data-view]').forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    grid.querySelectorAll('img').forEach(img => { img.sizes = sizes(); });
  }); });
  $('search').addEventListener('input', renderGrid);
  $('choice-filter').addEventListener('change', renderGrid);
  $('clear-filters').addEventListener('click', () => {
    $('search').value = '';
    $('choice-filter').value = 'all';
    document.querySelector('[data-category="all"]').click();
    $('search').focus({ preventScroll: true });
  });
  $('undo').addEventListener('click', () => {
    if (!undoStack.length) return;
    choices = undoStack.pop();
    changed();
    announce('Dernier choix annulé.');
  });
  $('viewer-close').addEventListener('click', () => closeDialog(viewer));
  $('viewer-prev').addEventListener('click', () => step(-1));
  $('viewer-next').addEventListener('click', () => step(1));
  $('viewer-remove').addEventListener('change', () => applyChoice(viewerItems[viewerIndex].slug, 'removed'));
  $('viewer-feature').addEventListener('click', () => applyChoice(viewerItems[viewerIndex].slug, 'featured'));
  $('viewer-image').addEventListener('error', () => { $('viewer-image-error').hidden = false; });
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') { event.preventDefault(); step(event.key === 'ArrowRight' ? 1 : -1); }
  });
  $('viewer-stage').addEventListener('pointerdown', event => { pointerStart = event.isPrimary ? { x: event.clientX, y: event.clientY } : null; });
  $('viewer-stage').addEventListener('pointercancel', () => { pointerStart = null; });
  $('viewer-stage').addEventListener('pointerup', event => {
    if (!pointerStart) return;
    const dx = event.clientX - pointerStart.x;
    const dy = event.clientY - pointerStart.y;
    pointerStart = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
  });
  $('review').addEventListener('click', () => { renderReview(); openDialog(review, $('review-close')); });
  $('review-close').addEventListener('click', () => closeDialog(review));
  $('copy-selection').addEventListener('click', copySelection);
  $('export').addEventListener('click', exportChoices);
  $('confirm').addEventListener('click', async () => {
    $('confirm').disabled = true;
    $('confirmation-status').textContent = 'Enregistrement de la sélection…';
    const capturedRevision = revision;
    const saved = await save(true);
    if (capturedRevision !== revision) { renderReview(); return; }
    if (saved) {
      renderReview();
      $('confirmation-status').textContent = 'Sélection validée et enregistrée. Reviens dans la conversation pour lancer le nouvel accrochage.';
    } else {
      choices.confirmedAt = new Date().toISOString();
      writeLocal();
      renderReview();
      $('save-status').textContent = 'Sélection prête à transmettre.';
      $('confirmation-status').textContent = 'Sélection validée. Clique sur « Copier ma sélection », puis colle-la dans notre conversation.';
      $('copy-selection').focus();
    }
  });
  $('retry').addEventListener('click', init);
  init();
})();
