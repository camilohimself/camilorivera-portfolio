(() => {
  'use strict';

  const collection = document.getElementById('collection');
  const artwork = document.getElementById('artwork');
  if (!collection || !artwork) return;

  const inline = collection.hasAttribute('data-inline-collection');
  const site = new URL(`${document.documentElement.dataset.siteRoot || '.'}/`, document.baseURI);
  const grid = document.getElementById('collection-grid');
  const status = document.getElementById('collection-status');
  const collectionTitle = document.getElementById('collection-title');
  const more = document.getElementById('collection-more');
  const toolbar = collection.querySelector('.collection-toolbar, .collection-filters');
  const artworkImage = document.getElementById('artwork-image');
  const artworkTitle = document.getElementById('artwork-title');
  const artworkDetail = document.getElementById('artwork-detail');
  const artworkCounter = document.getElementById('artwork-counter');
  const original = document.getElementById('artwork-original');
  const previous = document.getElementById('artwork-prev');
  const next = document.getElementById('artwork-next');
  const zoom = document.getElementById('artwork-zoom');
  const share = document.getElementById('artwork-share');
  const contact = document.getElementById('artwork-contact');
  const saveWork = document.getElementById('artwork-save');
  const resumeTrail = document.getElementById('artwork-resume-trail');
  const nextPaths = document.querySelectorAll('[data-after-collection]');
  const shareStatus = document.getElementById('artwork-share-status');
  const stage = artwork.querySelector('.artwork-stage');
  const filters = [...collection.querySelectorAll('[data-filter]')];
  const categories = ['all', 'paintings', 'encres', 'shooting', 'memories'];
  const viewButtons = [...document.querySelectorAll('[data-gallery-view]')];
  const archiveMenu = collection.querySelector('.collection-archives');
  const artworkMenu = artwork.querySelector('.artwork-secondary');
  const openingWorks = (collection.dataset.openingWorks || '').split(',').map(slug => slug.trim()).filter(Boolean);
  const openingOrder = new Map(openingWorks.map((slug, index) => [slug, index]));
  const leadingSlugs = new Set((collection.dataset.leadWorks || 'abstrait-996').split(',').map(slug => slug.trim()).filter(Boolean));
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => systemMotion.matches || document.documentElement.classList.contains('motion-reduced');
  let galleryView = 'exhibition';
  try { if ((sessionStorage.getItem('cr-gallery-view') || localStorage.getItem('cr-gallery-view')) === 'overview') galleryView = 'overview'; } catch (_) {}
  const batchSize = 18;
  const stateKey = '__crCollection';
  const session = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const sources = {
    works: { url: new URL('works.json', site), status: 'loading', items: [] },
    memories: { url: new URL('journal/archives.json', site), status: 'loading', items: [] }
  };
  const words = {
    fr: {
      all: 'Œuvres', paintings: 'Peintures', encres: 'Encres', shooting: 'Atelier', memories: 'Souvenirs',
      loading: 'Chargement…', more: 'Poursuivre l’exploration', retry: 'Réessayer',
      unavailable: 'Cette œuvre n’est plus présentée dans la collection.',
      imageFailed: 'L’image n’a pas pu être chargée. Réessaie ou poursuis la visite.',
      failed: 'Le chargement a échoué. Les images restent accessibles depuis leurs liens directs.',
      zoom: 'Agrandir', unzoom: 'Revenir à l’ensemble', zoomRegion: 'Image agrandie. Utiliser les flèches pour explorer.', share: 'Partager', copied: 'Lien copié.',
      copyFallback: 'Lien à copier : ', contact: 'Parler de cette œuvre',
      subject: title => `À propos de ${title}`, count: (visible, total) => `${visible} sur ${total}`,
      techniques: { 'Huile sur toile': 'Huile sur toile', 'Encre de Chine': 'Encre de Chine', Atelier: 'Atelier' }
    },
    en: {
      all: 'Works', paintings: 'Paintings', encres: 'Inks', shooting: 'Studio', memories: 'Memories',
      loading: 'Loading…', more: 'Keep exploring', retry: 'Try again',
      unavailable: 'This work is no longer shown in the collection.',
      imageFailed: 'The image could not load. Try again or continue exploring.',
      failed: 'The collection could not load. Images remain accessible through their direct links.',
      zoom: 'Zoom in', unzoom: 'See the whole image', zoomRegion: 'Enlarged image. Use the arrow keys to explore.', share: 'Share', copied: 'Link copied.',
      copyFallback: 'Link to copy: ', contact: 'Ask about this work',
      subject: title => `About ${title}`, count: (visible, total) => `${visible} of ${total}`,
      techniques: { 'Huile sur toile': 'Oil on canvas', 'Encre de Chine': 'India ink', Atelier: 'Studio' }
    }
  };
  let category = 'all';
  let visibleCount = batchSize;
  let activeRoute = null;
  let activeItems = [];
  let scrollLock = null;
  let historyPending = false;
  let pendingReading = null;
  let gridRenderKey = ''; // The grid on screen.
  let gridCategory = 'all'; // The static cards of the page belong to the full collection.
  let pendingKey = ''; // A grid waiting for its first images.
  let gridToken = 0;
  let shownImage = '';
  let touchStart = null;
  let suppressImageClickUntil = 0;
  let artworkReturn = null;
  let collectionReturn = null;
  let imageState = 'idle';
  let requestedImage = '';
  let adjacentImages = new Map();
  stage?.classList.add('viewer-stage');
  // The image follows the finger, the outgoing one leaves as a ghost (js/viewer-motion.js). The drop opens the viewer.
  const viewerMotion = window.CamiloViewerMotion?.create({
    dialog: artwork, stage, image: artworkImage, reduced: reducedMotion, onStep: navigate,
    zoomed: () => artwork.classList.contains('is-zoomed')
  });
  const imageStatus = document.getElementById('artwork-load-status') || document.createElement('p');
  imageStatus.id = 'artwork-load-status';
  imageStatus.className = 'artwork-load-status';
  imageStatus.setAttribute('role', 'status');
  imageStatus.hidden = true;
  if (!imageStatus.isConnected) stage?.append(imageStatus);

  // The icon stays outside the translated label, so both languages keep it.
  const setLabel = (element, value) => { (element.querySelector(':scope > span') || element).textContent = value; };
  const lang = () => document.documentElement.lang.startsWith('en') ? 'en' : 'fr';
  const text = () => words[lang()];
  const currentState = () => history.state && typeof history.state === 'object' ? history.state : {};
  const overlayState = () => currentState()[stateKey];
  // Keep the originating stop in this history entry, outside the public address of the work.
  const entryURL = new URL(location.href);
  const trailNames = {corps: ['Le corps', 'The body'], matiere: ['La matière', 'The paint'], memoire: ['La mémoire', 'The memory']};
  const trailStopPattern = /^(corps|matiere|memoire)-([1-4])$/;
  if (inline && entryURL.searchParams.has('etape')) {
    const stop = entryURL.searchParams.get('etape');
    const state = {...currentState()};
    const from = document.referrer && new URL(document.referrer);
    const trails = new URL('traversees/', site);
    if (from && from.origin === trails.origin && from.pathname.replace(/index\.html$/, '') === trails.pathname
        && readRoute()?.kind === 'works' && trailStopPattern.test(stop)) state.crTrailStop = stop;
    entryURL.searchParams.delete('etape');
    history.replaceState(state, '', entryURL);
  }
  const collectionVisible = () => inline || collection.open;
  const sourceFor = selected => sources[selected === 'memories' ? 'memories' : 'works'];
  const isMemory = item => typeof item.id === 'string';
  const identifier = item => isMemory(item) ? item.id : item.slug;
  const technique = item => text().techniques[item.technique] || item.technique || '';
  const label = item => isMemory(item)
    ? item.alt?.[lang()] || item.alt?.fr || item.alt?.en || ''
    : item.title || technique(item);
  const imagePath = item => new URL(isMemory(item)
    ? item.file : `images/${item.category}/${item.file}`, site).href;
  const routeHash = route => `#${route.kind === 'memories' ? 'fragment' : 'oeuvre'}/${encodeURIComponent(route.id)}`;

  function credit(item) {
    const value = typeof item.credit === 'string'
      ? item.credit : item.credit?.[lang()] || item.credit?.fr || item.credit?.en || '';
    return lang() === 'en' ? value.replace(/^Photographies\s*:\s*/, 'Photography: ') : value;
  }

  function itemsFor(selected) {
    if (selected === 'memories') return sources.memories.items;
    const items = sources.works.items.filter(item => selected === 'all'
      ? item.category === 'paintings' || item.category === 'encres'
      : item.category === selected);
    if (selected === 'all' || selected === 'paintings' || selected === 'encres') {
      items.sort((a, b) => (openingOrder.get(a.slug) ?? Number.MAX_SAFE_INTEGER) - (openingOrder.get(b.slug) ?? Number.MAX_SAFE_INTEGER));
    }
    return items;
  }

  function queryCategory() {
    const selected = new URL(location.href).searchParams.get('collection');
    return categories.includes(selected) ? selected : null;
  }

  function readRoute() {
    const match = location.hash.match(/^#(oeuvre|fragment)\/([^/]+)$/);
    if (!match) return null;
    try {
      return { kind: match[1] === 'fragment' ? 'memories' : 'works', id: decodeURIComponent(match[2]) };
    } catch (_) {
      return null;
    }
  }

  function makeRetry(anchor, scope) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.retry = scope;
    button.hidden = true;
    anchor.insertAdjacentElement('afterend', button);
    return button;
  }
  const collectionRetry = collection.querySelector('[data-retry]') || makeRetry(status, 'collection');
  const artworkRetry = artwork.querySelector('[data-retry]') || makeRetry(artworkDetail, 'artwork');

  function syncScrollLock() {
    const locked = (!inline && collection.open) || artwork.open;
    if (locked && !scrollLock) {
      scrollLock = {
        x: window.scrollX, y: window.scrollY,
        position: document.body.style.position, top: document.body.style.top,
        left: document.body.style.left, width: document.body.style.width,
        overflow: document.body.style.overflow
      };
      Object.assign(document.body.style, {
        position: 'fixed', top: `${-scrollLock.y}px`, left: `${-scrollLock.x}px`, width: '100%', overflow: 'hidden'
      });
    } else if (!locked && scrollLock) {
      const saved = scrollLock;
      scrollLock = null;
      Object.assign(document.body.style, {
        position: saved.position, top: saved.top, left: saved.left, width: saved.width, overflow: saved.overflow
      });
      window.scrollTo({ left: saved.x, top: saved.y, behavior: 'instant' });
    }
  }

  function show(dialog) {
    if (inline && dialog === collection) return;
    const opening = !dialog.open;
    if (opening) dialog.showModal();
    syncScrollLock();
    if (opening && dialog === artwork && activeRoute) viewerMotion?.open(artworkReturn?.node);
  }

  function closeMenu(menu, restoreFocus = true) {
    if (!menu?.open) return;
    const focusInside = menu.contains(document.activeElement);
    menu.open = false;
    if (restoreFocus && focusInside) menu.querySelector('summary')?.focus({ preventScroll: true });
  }

  function hide(dialog) {
    if (inline && dialog === collection) return;
    if (dialog === artwork) { closeMenu(artworkMenu, false); viewerMotion?.reset(); }
    if (dialog.open) dialog.close();
    syncScrollLock();
  }

  function renderCollection() {
    const source = sourceFor(category);
    const list = itemsFor(category);
    const shown = Math.min(visibleCount, list.length);
    const renderKey = `${lang()}:${category}:${galleryView}:${list.length}`;
    const sameGrid = renderKey === gridRenderKey;
    // A filter keeps the cards on screen, with their title and count, until the first images of the new
    // ones are decoded (js/motion.js). The pressed button answers at once.
    const motion = window.CamiloMotion;
    const waiting = source.status === 'ready' && renderKey !== gridRenderKey && category !== gridCategory
      && grid.children.length > 0 && collectionVisible() && typeof motion?.imagesReady === 'function';
    const heading = text()[category];
    const count = source.status === 'loading' ? text().loading
      : source.status === 'error' ? text().failed : text().count(shown, list.length);
    const renderedCategory = category;
    const announce = () => {
      collectionTitle.textContent = heading;
      status.textContent = count;
      grid.dataset.category = renderedCategory;
      const path = ['paintings', 'encres'].includes(renderedCategory) ? renderedCategory : 'journal';
      nextPaths.forEach(link => { link.hidden = link.dataset.afterCollection !== path; });
    };
    if (!waiting) announce();
    setLabel(more, text().more);
    collectionRetry.textContent = text().retry;
    collectionRetry.hidden = source.status !== 'error';
    more.hidden = waiting || source.status !== 'ready' || shown >= list.length;
    grid.setAttribute('aria-busy', String(source.status === 'loading' || waiting));
    grid.dataset.view = galleryView;
    viewButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.galleryView === galleryView)));
    document.querySelectorAll('[data-filter-count]').forEach(counter => {
      const kind = counter.dataset.filterCount;
      counter.textContent = sourceFor(kind).status === 'ready' ? itemsFor(kind).length : '—';
    });
    filters.forEach(button => {
      const selected = button.dataset.filter === category;
      const labelNode = button.querySelector('[data-filter-label]');
      if (labelNode) labelNode.textContent = text()[button.dataset.filter];
      else if (!button.querySelector('[data-filter-count]')) button.textContent = text()[button.dataset.filter];
      button.setAttribute('aria-pressed', String(selected));
      button.classList.toggle('is-active', selected);
    });

    // Leave static direct links available if the data service cannot respond.
    if (source.status !== 'ready' || (sameGrid && grid.childElementCount === shown)) {
      if (pendingKey) { pendingKey = ''; gridToken++; } // The grid on screen is the answer: stop waiting.
      if (source.status === 'ready') restoreReading();
      return;
    }
    if (pendingKey === renderKey) return;
    pendingKey = waiting ? renderKey : '';
    const token = ++gridToken;
    const fragment = document.createDocumentFragment();
    const start = sameGrid && shown > grid.childElementCount ? grid.childElementCount : 0;
    for (let index = start; index < shown; index++) {
      const item = list[index];
      const card = document.createElement('a');
      card.className = 'collection-card';
      card.href = imagePath(item);
      card.dataset[isMemory(item) ? 'memory' : 'piece'] = identifier(item);
      const dimensions = isMemory(item) ? [item.width, item.height]
        : typeof DIMS !== 'undefined' ? DIMS[`${item.category}/${item.file}`] : null;
      const ratio = dimensions?.[0] && dimensions?.[1] ? dimensions[0] / dimensions[1] : 1;
      card.dataset.format = ratio > 1.35 ? 'landscape' : ratio < .86 ? 'portrait' : 'square';
      card.dataset.emphasis = leadingSlugs.has(identifier(item)) ? 'lead' : 'regular';
      const image = document.createElement('img');
      image.className = 'collection-image';
      image.alt = label(item);
      image.loading = index < 2 ? 'eager' : 'lazy';
      image.decoding = 'async';
      if (inline && galleryView === 'exhibition' && dimensions?.[0] && dimensions[1]) {
        image.style.aspectRatio = `auto ${dimensions[0]} / ${dimensions[1]}`;
      }
      image.sizes = inline
        ? galleryView === 'overview'
          ? '(max-width: 600px) 42vw, (max-width: 1000px) 28vw, 22vw'
          : `(max-width: 700px) 88vw, ${card.dataset.format === 'landscape' ? 90 : card.dataset.emphasis === 'lead' ? 55 : index > 0 && leadingSlugs.has(identifier(list[index - 1])) ? 40 : 42}vw`
        : '(max-width: 600px) calc(50vw - 30px), 28vw';
      if (isMemory(item)) {
        if (item.width && item.height) {
          image.width = item.width;
          image.height = item.height;
        }
        if (item.variants?.length) {
          image.srcset = item.variants.map(variant => `${new URL(variant.file, site).href} ${variant.width}w`).join(', ');
        }
        image.src = imagePath(item);
      } else {
        const dims = typeof DIMS !== 'undefined' ? DIMS[`${item.category}/${item.file}`] : null;
        const stem = imagePath(item).replace(/\.webp$/, '');
        // Every work in works.json has the existing 480px and 800px derivatives.
        const variants = [480, 800].map(width => `${stem}-${width}.webp ${width}w`);
        if (dims) {
          image.width = dims[0];
          image.height = dims[1];
          if (dims[0] > 800) variants.push(`${imagePath(item)} ${dims[0]}w`);
        }
        image.srcset = variants.join(', ');
        image.src = `${stem}-480.webp`;
      }
      const caption = document.createElement('span');
      caption.className = 'collection-caption';
      const title = document.createElement('span');
      title.textContent = label(item);
      caption.append(title);
      const details = isMemory(item) ? credit(item) : technique(item);
      if (details && details !== label(item)) {
        const detail = document.createElement('small');
        detail.textContent = details;
        caption.append(detail);
      }
      card.append(image, caption);
      fragment.append(card);
    }
    const shownCategory = category;
    const place = () => {
      if (token !== gridToken) return; // A later filter, batch or language won.
      if (start) grid.append(fragment);
      else grid.replaceChildren(fragment);
      gridRenderKey = renderKey;
      gridCategory = shownCategory;
      pendingKey = '';
      more.hidden = shown >= list.length;
      announce();
      grid.setAttribute('aria-busy', 'false');
      restoreReading();
    };
    if (!waiting) { place(); return; }
    const images = [...fragment.querySelectorAll('img')];
    // Counted after the click handler, once the page has reached the gallery: cards keep the same boxes.
    Promise.resolve()
      .then(() => motion.imagesReady(images.slice(0, motion.onScreen(grid))))
      .then(place);
  }

  function setZoom(enabled, resetMotion = true) {
    if (viewerMotion?.closing) return;
    if (resetMotion) viewerMotion?.reset();
    artwork.classList.toggle('is-zoomed', enabled);
    stage?.classList.toggle('is-zoomed', enabled);
    if (zoom) {
      zoom.setAttribute('aria-pressed', String(enabled));
      zoom.textContent = enabled ? text().unzoom : text().zoom;
    }
    if (stage) {
      if (enabled) {
        stage.tabIndex = 0;
        stage.setAttribute('role', 'region');
        stage.setAttribute('aria-label', text().zoomRegion);
        stage.focus({ preventScroll: true });
      } else {
        if (document.activeElement === stage) zoom?.focus({ preventScroll: true });
        stage.removeAttribute('tabindex');
        stage.removeAttribute('role');
        stage.removeAttribute('aria-label');
        stage.scrollTo({ left: 0, top: 0, behavior: 'instant' });
      }
    }
  }

  function clearShareStatus() {
    if (!shareStatus) return;
    shareStatus.replaceChildren();
    shareStatus.hidden = true;
  }

  function refreshImageState() {
    const hasImage = Boolean(requestedImage);
    artwork.dataset.imageState = imageState;
    stage?.setAttribute('aria-busy', String(hasImage && imageState === 'loading'));
    imageStatus.textContent = imageState === 'error' ? text().imageFailed : text().loading;
    imageStatus.hidden = !hasImage || imageState === 'ready';
    artworkImage.hidden = !hasImage || imageState !== 'ready';
    artworkRetry.textContent = text().retry;
    artworkRetry.hidden = imageState !== 'error' && (!activeRoute || sources[activeRoute.kind].status !== 'error');
    if (zoom) zoom.disabled = imageState !== 'ready';
  }

  function loadArtworkImage(item, retry = false) {
    const path = imagePath(item);
    if (!retry && requestedImage === path && imageState !== 'idle') { refreshImageState(); return; }
    requestedImage = path;
    imageState = 'loading';
    artworkImage.hidden = true;
    // Clearing a failed URL forces an actual retry while preserving shared links.
    if (retry) artworkImage.removeAttribute('src');
    artworkImage.src = path;
    if (artworkImage.complete && artworkImage.naturalWidth && artworkImage.currentSrc === path) imageState = 'ready';
    refreshImageState();
  }

  function preloadAdjacent(item) {
    if (navigator.connection?.saveData || activeItems.length < 2) { adjacentImages.clear(); return; }
    const index = activeItems.indexOf(item);
    const paths = new Set([-1, 1].map(direction => imagePath(activeItems[(index + direction + activeItems.length) % activeItems.length])));
    for (const path of adjacentImages.keys()) if (!paths.has(path)) adjacentImages.delete(path);
    for (const path of paths) {
      if (path === requestedImage || adjacentImages.has(path)) continue;
      const image = new Image();
      image.decoding = 'async';
      image.src = path;
      adjacentImages.set(path, image);
    }

  // Holds the drop briefly while the work is still loading (direct link, history, work outside the grid).
  function imageSettled(limit = 300) {
    if (!artwork.open || imageState !== 'loading') return null;
    return new Promise(resolve => {
      const finish = () => {
        clearTimeout(timer);
        artworkImage.removeEventListener('load', finish);
        artworkImage.removeEventListener('error', finish);
        resolve();
      };
      const timer = setTimeout(finish, limit);
      artworkImage.addEventListener('load', finish);
      artworkImage.addEventListener('error', finish);
    });
  }
  }

  function renderArtwork() {
    if (!activeRoute) return;
    const source = sources[activeRoute.kind];
    const item = source.items.find(candidate => identifier(candidate) === activeRoute.id);
    if (resumeTrail) {
      const stop = currentState().crTrailStop;
      const match = typeof stop === 'string' && stop.match(trailStopPattern);
      resumeTrail.hidden = !item || !match;
      if (item && match) {
        const [fr, en] = trailNames[match[1]];
        resumeTrail.href = new URL('traversees/#' + stop, site).href;
        resumeTrail.textContent = lang() === 'en' ? `Resume ${en} · stop ${match[2]}` : `Reprendre « ${fr} » · étape ${match[2]}`;
      }
    }
    original.hidden = !item;
    if (zoom) zoom.hidden = !item;
    if (share) { share.hidden = !item; share.textContent = text().share; }
    if (contact) contact.hidden = !item || isMemory(item) || item.category === 'shooting';
    if (saveWork) {
      const eligible = item && !isMemory(item) && ['paintings', 'encres'].includes(item.category);
      saveWork.dataset.carnetWork = eligible ? item.slug : '';
      saveWork.hidden = !eligible || !window.CamiloCarnet;
      window.CamiloCarnet?.refresh();
    }
    if (!item) {
      activeItems = [];
      adjacentImages.clear();
      shownImage = '';
      requestedImage = '';
      imageState = 'idle';
      clearShareStatus();
      artworkImage.removeAttribute('src');
      artworkImage.alt = '';
      artworkTitle.textContent = source.status === 'loading' ? text().loading : text().unavailable;
      artworkDetail.textContent = source.status === 'error' ? text().failed : '';
      artworkCounter.textContent = '';
      original.removeAttribute('href');
      contact?.removeAttribute('href');
      previous.disabled = next.disabled = true;
      refreshImageState();
      return;
    }
    const selected = collectionVisible() ? itemsFor(category) : [];
    activeItems = selected.some(candidate => identifier(candidate) === identifier(item)) ? selected
      : itemsFor(isMemory(item) ? 'memories' : item.category === 'shooting' ? 'shooting' : 'all');
    const imageKey = `${activeRoute.kind}/${activeRoute.id}`;
    if (shownImage !== imageKey) {
      closeMenu(artworkMenu);
      shownImage = imageKey;
      setZoom(false, false);
      clearShareStatus();
    }
    artworkImage.alt = label(item);
    artworkTitle.textContent = label(item);
    artworkDetail.textContent = [
      !isMemory(item) ? technique(item) : '',
      typeof item.year === 'string' || typeof item.year === 'number' ? item.year : '',
      typeof item.dimensions === 'string' ? item.dimensions : '',
      credit(item)
    ].filter(Boolean).join(' · ');
    artworkCounter.textContent = `${activeItems.indexOf(item) + 1} / ${activeItems.length}`;
    original.href = imagePath(item);
    if (zoom) zoom.textContent = artwork.classList.contains('is-zoomed') ? text().unzoom : text().zoom;
    if (contact && !contact.hidden) {
      setLabel(contact, text().contact);
      contact.href = `mailto:camrivera@protonmail.com?subject=${encodeURIComponent(text().subject(label(item)))}`;
    }
    previous.disabled = next.disabled = activeItems.length < 2;
    loadArtworkImage(item);
    preloadAdjacent(item);
  }

  function selectCategory(selected) {
    if (category !== selected) visibleCount = batchSize;
    category = selected;
  }

  function rememberReading() {
    if (!inline || artwork.open || readRoute() || pendingReading || category !== gridCategory
      || category !== (queryCategory() || 'all') || grid.getAttribute('aria-busy') !== 'false') return;
    const bar = toolbar.getBoundingClientRect();
    const card = bar.top <= 0 && [...grid.children].find(item => {
      const rect = item.getBoundingClientRect();
      return rect.bottom > bar.bottom && rect.top < innerHeight;
    });
    const reading = { category, count: grid.childElementCount, y: window.scrollY };
    if (card) {
      reading.id = card.dataset.piece || card.dataset.memory;
      reading.offset = card.getBoundingClientRect().top - bar.bottom;
    }
    history.replaceState({ ...currentState(), [stateKey]: { ...overlayState(), reading } }, '');
  }

  function restoreReading() {
    const reading = pendingReading;
    if (!reading || reading.category !== gridCategory) return;
    // Native history traversal may still scroll after popstate. Align only once the matching cards are in place.
    requestAnimationFrame(() => {
      if (pendingReading !== reading) return;
      pendingReading = null;
      const card = reading.id && [...grid.children].find(item => (item.dataset.piece || item.dataset.memory) === reading.id);
      window.scrollTo({ top: reading.y, behavior: 'instant' });
      if (card) {
        window.scrollBy({
          top: card.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom - reading.offset,
          behavior: 'instant'
        });
        card.focus({ preventScroll: true });
      }
    });
  }

  function restoreFocus(closedCollection, closedRoute) {
    // Native dialog restoration cannot focus a card that was replaced by a new
    // translation or filter render. Resolve its identity again instead.
    requestAnimationFrame(() => {
      if (artwork.open) return;
      const available = element => element?.isConnected && element !== document.body
        && element !== document.documentElement && element.getClientRects().length
        && !element.closest('[inert]');
      if (closedCollection && !collectionVisible()) {
        const target = available(collectionReturn) ? collectionReturn : document.querySelector('.signature');
        target?.focus({ preventScroll: true });
        return;
      }
      const scope = collectionVisible() ? collection : document;
      const matches = route => route && [...scope.querySelectorAll('a[data-piece], a[data-memory]')].find(link =>
        link.dataset[route.kind === 'memories' ? 'memory' : 'piece'] === route.id && available(link));
      const originalNode = artworkReturn?.node;
      const target = available(originalNode) && scope.contains(originalNode) ? originalNode
        : matches(artworkReturn?.route) || matches(closedRoute);
      if (target) target.focus({ preventScroll: true });
      else if (collectionVisible()) {
        collectionTitle.tabIndex = -1;
        collectionTitle.focus({ preventScroll: true });
      } else document.querySelector('.signature')?.focus({ preventScroll: true });
    });
  }

  function syncLocation() {
    const wasArtworkOpen = artwork.open;
    const wasCollectionOpen = !inline && collection.open;
    const closingRoute = activeRoute;
    const state = overlayState();
    const route = readRoute();
    const fromQuery = queryCategory();
    if (inline) {
      selectCategory(fromQuery || (route?.kind === 'memories' ? 'memories' : 'all'));
      if (pendingReading?.category === category) visibleCount = pendingReading.count;
      renderCollection();
    }
    if (route) {
      if (state?.collection && categories.includes(state.category)) {
        selectCategory(state.category);
        renderCollection();
        show(collection);
      } else if (!inline && collection.open) {
        hide(collection);
      }
      activeRoute = route;
      renderArtwork();
      show(artwork);
    } else if (!inline && (state?.view === 'collection' || fromQuery)) {
      selectCategory(fromQuery || (categories.includes(state.category) ? state.category : 'all'));
      renderCollection();
      show(collection);
      activeRoute = null;
      hide(artwork);
    } else {
      activeRoute = null;
      hide(artwork);
      hide(collection);
    }
    const closedCollection = wasCollectionOpen && !collection.open;
    if ((wasArtworkOpen && !artwork.open) || closedCollection) restoreFocus(closedCollection, closingRoute);
  }

  // Opening or closing a dialog happens in a drop from the clicked element (js/drop.js).
  function dropSync(origin = null) {
    const drop = window.CamiloDrop;
    if (!drop) { syncLocation(); return; }
    const returnTo = artwork.open ? artworkReturn?.node : collectionReturn;
    viewerMotion?.reset();
    drop.swap(() => { syncLocation(); return imageSettled(); }, { origin, returnTo });
  }

  function setHistory(state, url, replace = false) {
    const nextState = { ...currentState(), [stateKey]: { ...state, session } };
    history[replace ? 'replaceState' : 'pushState'](nextState, '', url);
  }

  function openCollection(selected = 'all', opener = null) {
    rememberReading();
    pendingReading = null;
    if (!inline && !collection.open) collectionReturn = opener || document.activeElement;
    const normalized = categories.includes(selected) ? selected : 'all';
    if (category !== normalized || !collectionVisible()) visibleCount = batchSize;
    category = normalized;
    const state = overlayState();
    const url = new URL(location.href);
    if (inline) {
      url.searchParams.set('collection', category);
      url.hash = 'gallery';
      setHistory({ view: 'collection', category }, url, category === queryCategory() && !artwork.open);
    } else if (!collection.open || artwork.open) {
      url.searchParams.set('collection', category);
      url.hash = 'gallery';
      setHistory({ view: 'collection', category, hasBack: true, returnUrl: location.href }, url);
    } else {
      url.searchParams.set('collection', category);
      setHistory({ ...state, category }, url, true);
    }
    closeMenu(archiveMenu);
    if (inline) {
      syncLocation();
      document.getElementById('gallery')?.scrollIntoView({ behavior: 'instant', block: 'start' });
    } else dropSync(opener);
  }

  function openArtwork(route, opener = null) {
    rememberReading();
    pendingReading = null;
    if (!artwork.open) artworkReturn = { node: opener || document.activeElement, route };
    const state = overlayState();
    const url = new URL(location.href);
    url.hash = routeHash(route);
    setHistory({
      view: 'artwork', collection: collectionVisible(), category,
      hasBack: true, returnUrl: location.href,
      ...(artwork.open ? state : {})
    }, url, artwork.open);
    dropSync(opener);
  }

  function closeTop() {
    if (historyPending || viewerMotion?.closing) return;
    closeMenu(artworkMenu, false);
    if (artwork.open && viewerMotion && imageState === 'ready') {
      const wasZoomed = artwork.classList.contains('is-zoomed');
      setZoom(false);
      viewerMotion.close(finishCloseTop, wasZoomed);
      return;
    }
    finishCloseTop();
  }

  function finishCloseTop() {
    if (historyPending) return;
    setZoom(false);
    const state = overlayState();
    if (state?.session === session && state.hasBack) {
      historyPending = true;
      history.back();
      return;
    }
    const nextState = { ...currentState() };
    delete nextState[stateKey];
    delete nextState.crTrailStop;
    const url = new URL(location.href);
    if (readRoute()) url.hash = inline ? 'gallery' : '';
    else { url.searchParams.delete('collection'); if (url.hash === '#gallery') url.hash = ''; }
    history.replaceState(nextState, '', url);
    dropSync();
  }

  function navigate(direction) {
    if (!activeRoute || activeItems.length < 2 || viewerMotion?.closing) return;
    const index = activeItems.findIndex(item => identifier(item) === activeRoute.id);
    const item = activeItems[(index + direction + activeItems.length) % activeItems.length];
    const route = { kind: isMemory(item) ? 'memories' : 'works', id: identifier(item) };
    const url = new URL(location.href);
    url.hash = routeHash(route);
    setHistory({ ...(overlayState() || {}), view: 'artwork', category, collection: collectionVisible() }, url, true);
    const render = () => { activeRoute = route; renderArtwork(); };
    if (viewerMotion && imageState === 'ready') viewerMotion.step(direction, render);
    else { viewerMotion?.reset(); render(); }
  }

  async function shareArtwork() {
    if (!activeRoute) return;
    const url = new URL('oeuvres/', site);
    url.searchParams.set('collection', category);
    url.hash = routeHash(activeRoute);
    const routeAtStart = routeHash(activeRoute);
    const title = artworkTitle.textContent;
    const stillCurrent = () => activeRoute && routeHash(activeRoute) === routeAtStart;
    if (navigator.share) {
      try { await navigator.share({ title: `${title} — Camilo Rivera`, url: url.href }); return; }
      catch (error) { if (error.name === 'AbortError') return; }
    }
    try {
      if (!navigator.clipboard?.writeText) throw new Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url.href);
      if (shareStatus && stillCurrent()) { shareStatus.textContent = text().copied; shareStatus.hidden = false; }
    } catch (_) {
      if (!shareStatus || !stillCurrent()) return;
      const link = document.createElement('a');
      link.href = url.href;
      link.textContent = url.href;
      shareStatus.replaceChildren(document.createTextNode(text().copyFallback), link);
      shareStatus.hidden = false;
    }
  }

  async function loadSource(source, memory) {
    source.status = 'loading';
    try {
      const response = await fetch(source.url);
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (!Array.isArray(data)) throw new Error('Invalid collection');
      const valid = data.every(item => item && (memory
        ? typeof item.id === 'string' && /^images\/[a-z0-9_./-]+\.(webp|jpe?g|png)$/i.test(item.file)
        : typeof item.slug === 'string' && ['paintings', 'encres', 'shooting'].includes(item.category)
          && typeof item.file === 'string' && !/[\\/]/.test(item.file)));
      if (!valid) throw new Error('Invalid image entries');
      source.items = memory ? data : data.filter(item => item.published !== false);
      source.status = 'ready';
    } catch (_) {
      source.status = 'error';
    }
    renderCollection();
    renderArtwork();
  }

  function loadData(retry = false) {
    const pending = Object.entries(sources)
      .filter(([, source]) => !retry || source.status === 'error')
      .map(([kind, source]) => loadSource(source, kind === 'memories'));
    renderCollection();
    renderArtwork();
    return Promise.all(pending);
  }

  filters.forEach(button => button.addEventListener('click', () => {
    if (button.dataset.filter === category) { closeMenu(archiveMenu); return; }
    openCollection(button.dataset.filter);
  }));
  more.addEventListener('click', () => {
    if (more.hidden) return;
    const previousCount = grid.childElementCount;
    visibleCount = previousCount + batchSize;
    renderCollection();
    const firstNew = grid.children[previousCount];
    if (!firstNew) return;
    firstNew.focus({ preventScroll: true });
    const scrollArea = inline ? window : collection;
    scrollArea.scrollBy({
      top: firstNew.getBoundingClientRect().top - toolbar.getBoundingClientRect().bottom - 12,
      behavior: 'instant'
    });
    rememberReading();
  });
  document.getElementById('collection-close')?.addEventListener('click', closeTop);
  document.getElementById('artwork-close').addEventListener('click', closeTop);
  previous.addEventListener('click', () => navigate(-1));
  next.addEventListener('click', () => navigate(1));
  zoom?.addEventListener('click', () => setZoom(!artwork.classList.contains('is-zoomed')));
  artworkImage.addEventListener('click', () => {
    if (Date.now() < suppressImageClickUntil || imageState !== 'ready') return;
    setZoom(!artwork.classList.contains('is-zoomed'));
  });
  share?.addEventListener('click', shareArtwork);
  collectionRetry.addEventListener('click', () => { window.crCollection.ready = loadData(true); });
  artworkRetry.addEventListener('click', () => {
    const source = activeRoute && sources[activeRoute.kind];
    const item = source?.items.find(candidate => identifier(candidate) === activeRoute.id);
    if (item && imageState === 'error') loadArtworkImage(item, true);
    else window.crCollection.ready = loadData(true);
  });
  artworkImage.addEventListener('load', () => {
    if (!requestedImage || artworkImage.currentSrc !== requestedImage || !artworkImage.naturalWidth) return;
    imageState = 'ready';
    refreshImageState();
  });
  artworkImage.addEventListener('error', () => {
    if (!requestedImage || artworkImage.src !== requestedImage) return;
    imageState = 'error';
    refreshImageState();
  });

  viewButtons.forEach(button => button.addEventListener('click', () => {
    const selected = button.dataset.galleryView;
    if (!['exhibition', 'overview'].includes(selected) || selected === galleryView) return;
    const visibleCard = [...grid.children].find(card => card.getBoundingClientRect().bottom > 150);
    const identity = visibleCard?.dataset.piece || visibleCard?.dataset.memory;
    const previousTop = visibleCard?.getBoundingClientRect().top;
    const preservePosition = grid.getBoundingClientRect().top < 0;
    galleryView = selected;
    // « Ne rien garder » : le mode de lecture ne dure que le temps de l’onglet.
    try { (localStorage.getItem('cr-notice') === 'rien' ? sessionStorage : localStorage).setItem('cr-gallery-view', galleryView); } catch (_) {}
    renderCollection();
    if (preservePosition && identity) {
      const replacement = [...grid.children].find(card => (card.dataset.piece || card.dataset.memory) === identity);
      if (replacement) window.scrollBy({ top: replacement.getBoundingClientRect().top - previousTop, behavior: 'instant' });
    }
  }));

  document.addEventListener('click', event => {
    if (archiveMenu?.open && !archiveMenu.contains(event.target)) closeMenu(archiveMenu);
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const opener = event.target.closest('[data-open-collection]');
    if (opener) {
      event.preventDefault();
      openCollection(opener.dataset.category || 'all', opener);
      return;
    }
    const link = event.target.closest('a[data-piece], a[data-memory]');
    if (!link) return;
    if (sources[link.hasAttribute('data-memory') ? 'memories' : 'works'].status === 'error') return;
    event.preventDefault();
    openArtwork(link.hasAttribute('data-memory')
      ? { kind: 'memories', id: link.dataset.memory }
      : { kind: 'works', id: link.dataset.piece }, link);
  });

  for (const dialog of inline ? [artwork] : [collection, artwork]) {
    dialog.addEventListener('cancel', event => {
      event.preventDefault();
      if (dialog === artwork && artworkMenu?.open) { closeMenu(artworkMenu); return; }
      closeTop();
    });
    dialog.addEventListener('click', event => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) closeTop();
    });
    dialog.addEventListener('close', () => {
      if (dialog === artwork) closeMenu(artworkMenu, false);
      syncScrollLock();
    });
  }

  // A plain swipe, only without js/viewer-motion.js: with it, one gesture would step twice.
  if (stage && !viewerMotion) {
    stage.addEventListener('touchstart', event => {
      if (event.touches.length !== 1 || artwork.classList.contains('is-zoomed')) { touchStart = null; return; }
      touchStart = { x: event.touches[0].clientX, y: event.touches[0].clientY, time: Date.now() };
    }, { passive: true });
    stage.addEventListener('touchend', event => {
      if (!touchStart || !event.changedTouches.length) return;
      const deltaX = event.changedTouches[0].clientX - touchStart.x;
      const deltaY = event.changedTouches[0].clientY - touchStart.y;
      if (Math.abs(deltaX) > 60 && Math.abs(deltaX) > Math.abs(deltaY) * 1.5 && Date.now() - touchStart.time < 800) {
        suppressImageClickUntil = Date.now() + 500;
        navigate(deltaX > 0 ? -1 : 1);
      }
      touchStart = null;
    }, { passive: true });
    stage.addEventListener('touchcancel', () => { touchStart = null; }, { passive: true });
  }

  document.addEventListener('keydown', event => {
    const openMenu = artwork.open ? artworkMenu : archiveMenu;
    if (event.key === 'Escape' && openMenu?.open) {
      event.preventDefault();
      event.stopPropagation();
      closeMenu(openMenu);
      return;
    }
    if (!artwork.open || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if ((event.key === 'ArrowLeft' || event.key === 'ArrowRight') && !artwork.classList.contains('is-zoomed')) {
      event.preventDefault();
      navigate(event.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  window.addEventListener('popstate', () => {
    historyPending = false;
    pendingReading = inline && !artwork.open && !readRoute() ? overlayState()?.reading : null;
    dropSync();
  });
  if (inline) {
    if ('onscrollend' in window) window.addEventListener('scrollend', rememberReading);
    else {
      let scrollTimer;
      window.addEventListener('scroll', () => {
        clearTimeout(scrollTimer);
        scrollTimer = setTimeout(rememberReading, 180);
      }, { passive: true });
    }
    window.addEventListener('pagehide', rememberReading);
  }
  window.addEventListener('hashchange', () => dropSync());
  const refreshLanguage = () => { renderCollection(); renderArtwork(); };
  window.addEventListener('crlanguage', refreshLanguage);
  document.addEventListener('crlanguage', refreshLanguage);
  new MutationObserver(refreshLanguage).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });

  window.crCollection = { ready: null, open: openCollection };
  window.v01Collection = window.crCollection;
  artworkTitle.setAttribute('aria-live', 'polite');
  artworkTitle.setAttribute('aria-atomic', 'true');
  category = queryCategory() || (readRoute()?.kind === 'memories' ? 'memories' : 'all');
  if (inline && !readRoute()) pendingReading = overlayState()?.reading;
  window.crCollection.ready = loadData();
  syncLocation();
})();
