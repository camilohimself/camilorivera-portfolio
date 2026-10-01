(() => {
  'use strict';
  const html = document.documentElement;
  const motion = document.querySelector('#motion-toggle');
  const language = document.querySelector('#language-toggle');
  const systemMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const river = document.querySelector('.river');
  const track = document.querySelector('.river-track');
  const stage = document.querySelector('.river-stage');
  const video = document.querySelector('#inner-film');
  const filmToggle = document.querySelector('#film-toggle');
  const filmSurfaceToggle = document.querySelector('#film-surface-toggle');
  const soundToggle = document.querySelector('#sound-toggle');
  const filmError = document.querySelector('#film-error');
  const wayfinder = document.querySelector('.wayfinder');
  const entrance = document.querySelector('.entrance');
  const heroPool = document.querySelector('.hero-pool');
  const memorySection = document.querySelector('.memory');
  const memoryCards = [...document.querySelectorAll('.memory-card')];
  const riverWorks = [...document.querySelectorAll('.river-work')];
  const filmSection = document.querySelector('.moving-image');
  const texts = [...document.querySelectorAll('[data-en]')].map(el => [el, el.innerHTML]);
  const labels = [...document.querySelectorAll('[data-label-en]')].map(el => [el, el.getAttribute('aria-label')]);
  const alts = [...document.querySelectorAll('[data-alt-en]')].map(el => [el, el.alt]);
  let reduced = false, chosenReduced = false, lang = 'fr', pending = false, distance = 0;
  let filmVisible = false, filmUserPaused = false, filmUserStarted = false, filmPending = false, filmBlocked = false;
  const read = key => { try { return localStorage.getItem(key) || localStorage.getItem(key.replace('cr-', 'v01-')); } catch { return null; } };
  const save = (key, value) => { try { localStorage.setItem(key, value); } catch {} };
  const choose = (fr, en) => lang === 'fr' ? fr : en;
  chosenReduced = read('cr-motion') === 'reduced';
  lang = read('cr-language') === 'en' ? 'en' : 'fr';

  function applyLanguage() {
    html.lang = lang;
    save('cr-language', lang);
    texts.forEach(([el, fr]) => { el.innerHTML = lang === 'en' ? el.dataset.en : fr; });
    labels.forEach(([el, fr]) => el.setAttribute('aria-label', lang === 'en' ? el.dataset.labelEn : fr));
    alts.forEach(([el, fr]) => { el.alt = lang === 'en' ? el.dataset.altEn : fr; });
    language.textContent = lang === 'fr' ? 'EN' : 'FR';
    language.setAttribute('aria-label', choose('Switch to English', 'Passer en français'));
    document.title = choose('Camilo Rivera — Espace intérieur', 'Camilo Rivera — Inner space');
    syncMotionLabel(); syncFilm();
    document.dispatchEvent(new CustomEvent('crlanguage'));
    measure();
  }
  function syncMotionLabel() {
    const label = reduced ? choose('Mouvements réduits', 'Reduced motion') : choose('Réduire les mouvements', 'Reduce motion');
    motion.setAttribute('aria-label', label); motion.title = label;
    motion.setAttribute('aria-pressed', String(reduced));
    motion.disabled = systemMotion.matches;
    motion.querySelector('span').textContent = reduced ? '▷' : 'Ⅱ';
  }
  function applyMotion() {
    const wasReduced = reduced;
    reduced = chosenReduced || systemMotion.matches;
    save('cr-motion', chosenReduced ? 'reduced' : 'full');
    html.classList.toggle('motion-reduced', reduced);
    if (reduced && !wasReduced) filmUserStarted = false;
    updatePlayback();
    syncMotionLabel(); measure();
  }
  motion.addEventListener('click', () => { chosenReduced = !chosenReduced; save('cr-motion', chosenReduced ? 'reduced' : 'full'); applyMotion(); });
  systemMotion.addEventListener('change', applyMotion);
  language.addEventListener('click', () => { lang = lang === 'fr' ? 'en' : 'fr'; save('cr-language', lang); applyLanguage(); });

  // Nested contours share a shape, with progressively smaller variations.
  // They move only with scrolling, never as an idle background loop.
  const svgNS = 'http://www.w3.org/2000/svg';
  const contours = document.querySelector('#contour-lines');
  for (let ring = 0; ring < 23; ring++) {
    const path = document.createElementNS(svgNS, 'path');
    let d = '';
    for (let i = 0; i <= 150; i++) {
      const a = i / 150 * Math.PI * 2;
      const r = 192 + ring * 10 + 22 * Math.sin(a * 3 + ring * .055) + 12 * Math.cos(a * 5 - ring * .035);
      const x = 550 + Math.cos(a) * r * 1.08;
      const y = 425 + Math.sin(a) * r * .82;
      d += `${i ? 'L' : 'M'}${x.toFixed(2)},${y.toFixed(2)}`;
    }
    path.setAttribute('d', d + 'Z'); contours.append(path);
  }
  function measure() {
    river.classList.remove('is-flowing'); river.style.height = '';
    distance = Math.max(0, track.offsetWidth - window.innerWidth);
    // Very short screens use a normal horizontal gallery; page scrolling stays native.
    if (!reduced && window.innerHeight >= 580 && distance > 0) {
      river.classList.add('is-flowing');
      river.style.height = `${window.innerHeight + distance * .82}px`;
    }
    schedule();
  }
  const clamp = x => Math.max(0, Math.min(1, x));
  function paint() {
    pending = false;
    const rect = river.getBoundingClientRect();
    const p = clamp(-rect.top / Math.max(1, river.offsetHeight - stage.offsetHeight));
    if (river.classList.contains('is-flowing')) river.style.setProperty('--river-x', `${-distance * p}px`);
    river.style.setProperty('--progress', p);
    const total = document.documentElement.scrollHeight - window.innerHeight;
    html.style.setProperty('--depth', `${clamp(scrollY / Math.max(1, total)) * 82}%`);
    if (!document.querySelector('dialog[open]')) wayfinder.hidden = scrollY < window.innerHeight * .6;
    if (!reduced) {
      const h = entrance.getBoundingClientRect();
      if (h.bottom > 0) {
        const t = clamp(-h.top / h.height);
        heroPool.style.transform = `translateY(${t * 120}px) rotate(${-17 + t * 65}deg) scale(${1 + t * .58})`;
        entrance.style.setProperty('--name-x', `${-t * 75}px`);
        entrance.style.setProperty('--name-y', `${-t * 45}px`);
        entrance.style.setProperty('--art-y', `${t * 68}px`);
        entrance.style.setProperty('--art-scale', 1 + t * .24);
        entrance.style.setProperty('--art-turn', `${-5 + t * 19}deg`);
        entrance.style.setProperty('--memory-y', `${-t * 100}px`);
        entrance.style.setProperty('--memory-x', `${-t * 45}px`);
        contours.style.transform = `rotate(${t * 45}deg) scale(${1 + t * .4})`;
        contours.style.transformOrigin = '550px 425px';
      }
      if (rect.bottom > 0 && rect.top < window.innerHeight) {
        river.style.setProperty('--echo-x', `${-p * window.innerWidth * .5}px`);
        riverWorks.forEach((work, index) => {
          // Use the layout position, not the transformed bounds, to avoid feedback.
          const center = work.offsetLeft + work.offsetWidth / 2 - distance * p;
          const position = Math.max(-1, Math.min(1, (center - innerWidth / 2) / innerWidth));
          work.style.setProperty('--work-y', `${position * (index % 2 ? -65 : 45)}px`);
          work.style.setProperty('--work-turn', `${position * -12}deg`);
          work.style.setProperty('--work-scale', 1.03 - Math.abs(position) * .14);
        });
      }
      const m = memorySection.getBoundingClientRect();
      if (m.bottom > 0 && m.top < innerHeight) {
        const t = clamp((innerHeight - m.top) / (m.height + innerHeight));
        memorySection.style.setProperty('--well-y', `${(t - .5) * 160}px`);
        memorySection.style.setProperty('--well-turn', `${-12 + t * 36}deg`);
        memoryCards.forEach((card, index) => card.style.setProperty('--drift-y', `${(t - .5) * (index % 2 ? -105 : 85)}px`));
      }
      if (rect.top > -220 && rect.top < window.innerHeight + 220) {
        const t = clamp(1 - rect.top / window.innerHeight);
        document.querySelector('#wave-enter-path').setAttribute('d', `M0 ${170 - t * 90} C240 ${260 - t * 110} 430 ${t * 120} 730 ${80 - t * 50} C1020 ${165 + t * 40} 1150 ${t * 80} 1440 ${100 - t * 60} L1440 230 L0 230Z`);
      }
    } else {
      heroPool.style.transform = '';
      contours.style.transform = '';
    }
  }
  function schedule() { if (!pending) { pending = true; requestAnimationFrame(paint); } }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', measure);
  window.addEventListener('load', measure);
  document.fonts.ready.then(measure);
  track.addEventListener('focusin', event => {
    const item = event.target.closest('.river-work, .river-end');
    if (!item || !river.classList.contains('is-flowing')) return;
    const offset = Math.max(0, item.offsetLeft - window.innerWidth * .18);
    const p = clamp(offset / Math.max(1, distance));
    window.scrollTo({ top: river.offsetTop + p * (river.offsetHeight - stage.offsetHeight), behavior: 'instant' });
  });

  function syncFilm() {
    const label = video.paused ? choose('Lire le film', 'Play the film') : choose('Mettre en pause', 'Pause the film');
    filmToggle.querySelector('span').textContent = label;
    filmSurfaceToggle.setAttribute('aria-label', label);
    filmSection.classList.toggle('film-is-playing', !video.paused);
    soundToggle.textContent = video.muted ? choose('Son coupé', 'Sound off') : choose('Son activé', 'Sound on');
    soundToggle.setAttribute('aria-pressed', String(!video.muted));
  }
  function shouldPlayFilm() {
    const economy = navigator.connection?.saveData || /^(slow-)?2g$/.test(navigator.connection?.effectiveType || '');
    return filmVisible && !document.hidden && !document.querySelector('dialog[open]') &&
      !filmUserPaused && !filmBlocked && (filmUserStarted || (!reduced && !economy));
  }
  function updatePlayback() {
    if (!shouldPlayFilm()) { video.pause(); syncFilm(); return; }
    if (filmPending || !video.paused) return;
    filmPending = true;
    Promise.resolve(video.play()).then(() => { filmError.textContent = ''; }).catch(error => {
      if (error.name !== 'AbortError') {
        filmBlocked = true;
        filmError.textContent = choose('Appuyez pour lancer le film.', 'Press to play the film.');
      }
    }).finally(() => {
      filmPending = false;
      if (!shouldPlayFilm()) video.pause();
      else if (video.paused) updatePlayback();
      syncFilm();
    });
  }
  function toggleFilm() {
    if (!video.paused || filmPending) {
      filmUserPaused = true;
      video.pause();
    } else {
      filmUserPaused = false;
      filmUserStarted = true;
      filmBlocked = false;
      filmError.textContent = '';
      if (video.error) video.load();
      updatePlayback();
    }
    syncFilm();
  }
  filmToggle.addEventListener('click', toggleFilm);
  filmSurfaceToggle.addEventListener('click', toggleFilm);
  soundToggle.addEventListener('click', () => { video.muted = !video.muted; syncFilm(); });
  video.addEventListener('play', syncFilm); video.addEventListener('pause', syncFilm);
  new IntersectionObserver(entries => {
    filmVisible = entries[0].isIntersecting && entries[0].intersectionRatio >= .2;
    updatePlayback();
  }, { threshold: [0, .2] }).observe(filmSection);
  new MutationObserver(updatePlayback).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  document.addEventListener('visibilitychange', updatePlayback);
  navigator.connection?.addEventListener?.('change', updatePlayback);
  window.addEventListener('pagehide', () => video.pause());
  window.addEventListener('pageshow', updatePlayback);
  applyMotion(); applyLanguage();
})();
