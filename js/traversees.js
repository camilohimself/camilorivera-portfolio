/* Three edited paths, ordinary links, and a quiet marker of where you are. */
(() => {
  'use strict';
  const root = document.documentElement;
  const sections = [...document.querySelectorAll('[data-trail]')];
  if (!sections.length) return;
  const trails = sections.map(section => ({
    section,
    id: section.dataset.trail || section.id,
    stops: [...section.querySelectorAll('[data-trail-stop]')]
  }));
  const pickerLinks = [...document.querySelectorAll('[data-trail-link]')];
  const progress = document.querySelector('[data-trail-progress]');
  const position = progress?.querySelector('[data-trail-position]');
  const name = progress?.querySelector('[data-trail-progress-name]');
  const previous = progress?.querySelector('[data-trail-prev]');
  const next = progress?.querySelector('[data-trail-next]');
  const nextLabel = progress?.querySelector('[data-trail-next-label]');
  const previousLabel = progress?.querySelector('[data-trail-prev-label]');
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const calm = () => systemMotion.matches || root.classList.contains('motion-reduced');
  const paused = () => document.hidden || Boolean(document.querySelector('dialog[open]'));
  const english = () => root.lang === 'en';
  const text = (fr, en) => english() ? en : fr;
  let active = trails[0];
  let current = 0;
  let frame = 0;
  let navigationFrame = 0;
  let syncedURL = '';

  function targetForHash(hash = location.hash) {
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
    const target = id && document.getElementById(id);
    if (!target) return null;
    const trail = trails.find(item => item.section === target || item.section.contains(target));
    return trail ? {trail, target} : null;
  }

  function titleForTrail(trail) {
    const section = trail.section;
    const named = section.dataset[english() ? 'trailTitleEn' : 'trailTitleFr'];
    return named || document.getElementById(section.getAttribute('aria-labelledby'))?.textContent?.trim() || trail.id;
  }

  function titleForStop(stop) {
    return stop.dataset[english() ? 'stopTitleEn' : 'stopTitleFr'] ||
      stop.querySelector('h2, h3')?.textContent?.trim() || titleForTrail(active);
  }

  function renderProgress() {
    if (!active.stops.length) return;
    const stop = active.stops[current];
    const last = current === active.stops.length - 1;
    const following = trails[(trails.indexOf(active) + 1) % trails.length];
    if (position) position.textContent = `${current + 1} / ${active.stops.length}`;
    if (name) name.textContent = titleForStop(stop);
    if (previous) {
      previous.href = '#' + (current ? active.stops[current - 1].id : active.section.id);
      previous.setAttribute('aria-label', current ?
        text('Étape précédente : ', 'Previous stop: ') + titleForStop(active.stops[current - 1]) :
        text('Début de la traversée : ', 'Start of the path: ') + titleForTrail(active));
    }
    if (previousLabel) previousLabel.textContent = current ? text('Étape précédente', 'Previous stop') : text('Le début', 'The beginning');
    if (next) {
      next.href = '#' + (last ? following.section.id : active.stops[current + 1].id);
      next.setAttribute('aria-label', last ?
        text('Autre traversée : ', 'Another path: ') + titleForTrail(following) :
        text('Étape suivante : ', 'Next stop: ') + titleForStop(active.stops[current + 1]));
    }
    if (nextLabel) nextLabel.textContent = last ? text('Autre traversée', 'Another path') : text('Étape suivante', 'Next stop');
  }

  function select(trail) {
    const changed = trail !== active;
    active = trail;
    sections.forEach(section => { section.hidden = section !== active.section; });
    pickerLinks.forEach(link => {
      if (link.dataset.trailLink === active.id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (changed) {
      current = 0;
      // A film in the path being left must not keep playing out of sight.
      sections.filter(section => section.hidden).forEach(section => section.querySelectorAll('video').forEach(video => video.pause()));
    }
    renderProgress();
  }

  function paint() {
    frame = 0;
    if (paused()) return;
    const bounds = active.section.getBoundingClientRect();
    const readingLine = Math.max(120, innerHeight * .34);
    let index = 0;
    // Read the four stops together; changing the small navigation happens afterwards.
    const tops = active.stops.map(stop => stop.getBoundingClientRect().top);
    tops.forEach((top, i) => { if (top <= readingLine) index = i; });
    if (index !== current) {
      current = index;
      renderProgress();
    }
    if (progress) progress.hidden = !active.stops.length || bounds.top > innerHeight * .65 || bounds.bottom < 140;
  }

  function schedule() {
    if (!frame && !paused()) frame = requestAnimationFrame(paint);
  }

  function scrollToTarget(target, smooth = false) {
    if (!target) return;
    target.scrollIntoView({block: 'start', behavior: smooth && !calm() ? 'smooth' : 'instant'});
    schedule();
  }

  function syncLocation({restore = false, state = history.state, initial = false} = {}) {
    cancelAnimationFrame(navigationFrame);
    const destination = targetForHash();
    // Ordinary page anchors (for example #top) do not change the chosen path.
    select(destination?.trail || (location.hash ? active : trails[0]));
    syncedURL = location.href;
    const restoreY = restore && Number.isFinite(state?.crTrailScroll) ? state.crTrailScroll : null;
    navigationFrame = requestAnimationFrame(() => {
      navigationFrame = 0;
      if (restoreY !== null) window.scrollTo({top: restoreY, behavior: 'instant'});
      else if (destination) {
        if (initial && destination.target.hasAttribute('data-trail-stop')) {
          destination.target.tabIndex = -1;
          destination.target.focus({preventScroll: true});
        }
        scrollToTarget(destination.target);
      }
      else if (!initial && !location.hash) window.scrollTo({top: 0, behavior: 'instant'});
      schedule();
    });
  }

  document.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target.closest('a[data-trail-link], a[data-trail-prev], a[data-trail-next]');
    if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
    const destination = targetForHash(url.hash);
    if (!destination) return;
    event.preventDefault();
    cancelAnimationFrame(navigationFrame);
    navigationFrame = 0;
    if (url.href !== location.href) {
      history.replaceState({...history.state, crTrailScroll: scrollY}, '', location.href);
      history.pushState({crTrail: true}, '', url.hash);
    }
    select(destination.trail);
    // End-of-path links disappear with the old path. Give keyboard readers a
    // visible starting point instead of leaving focus inside hidden content.
    if (link.closest('[data-trail]')?.hidden) {
      const heading = document.getElementById(destination.trail.section.getAttribute('aria-labelledby'));
      if (heading) {
        heading.setAttribute('tabindex', '-1');
        heading.focus({preventScroll: true});
      }
    }
    syncedURL = location.href;
    scrollToTarget(destination.target, true);
  });

  window.addEventListener('popstate', event => syncLocation({restore: true, state: event.state}));
  window.addEventListener('hashchange', () => { if (syncedURL !== location.href) syncLocation(); });
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule, {passive: true});
  window.addEventListener('load', schedule);
  window.addEventListener('pageshow', schedule);
  window.addEventListener('pagehide', () => {
    cancelAnimationFrame(frame);
    cancelAnimationFrame(navigationFrame);
    frame = navigationFrame = 0;
  });
  document.addEventListener('visibilitychange', schedule);
  document.addEventListener('crlanguage', () => { renderProgress(); schedule(); });
  new MutationObserver(() => { renderProgress(); schedule(); }).observe(root, {attributes: true, attributeFilter: ['lang', 'class']});
  new MutationObserver(schedule).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['open']});
  systemMotion.addEventListener('change', schedule);
  document.fonts?.ready.then(schedule);
  root.classList.add('trails-ready');
  syncLocation({initial: true});
})();
