(() => {
  'use strict';

  const root = document.documentElement;
  const section = document.getElementById('entree');
  const scene = section?.querySelector('.hero-scene');
  const lettering = document.getElementById('hero-lettering');
  const first = document.getElementById('hero-camil');
  const eye = document.getElementById('hero-o');
  const last = document.getElementById('hero-rivera');
  if (!scene || !lettering || !first || !eye || !last || !root.classList.contains('hero-immersion-enabled')) return;

  // Coordinates of the clear opening inside the hand-drawn o, in the SVG viewBox.
  const opening = {x: 247, y: 95, diameter: 14};
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let visible = false;
  let suspended = false;
  let dialogOpen = Boolean(document.querySelector('dialog[open]'));
  let layout;
  let frame = 0;

  function ease(value, start, end) {
    const t = Math.max(0, Math.min(1, (value - start) / (end - start)));
    return t * t * (3 - 2 * t);
  }

  function measure(bounds) {
    const box = lettering.getBoundingClientRect();
    if (!box.width || !bounds.height) return;
    const scale = box.width / lettering.viewBox.baseVal.width;
    return {
      height: bounds.height,
      widthInInk: bounds.width / scale,
      heightInInk: bounds.height / scale,
      centerX: (bounds.left + bounds.width / 2 - box.left) / scale,
      centerY: (bounds.top + bounds.height / 2 - box.top) / scale,
      maxZoom: Math.hypot(bounds.width, bounds.height) * 1.45 / (opening.diameter * scale)
    };
  }

  function render() {
    frame = 0;
    if (!visible || suspended || document.hidden || dialogOpen) return;
    if (!layout) layout = measure(scene.getBoundingClientRect());
    if (!layout) return;
    const reduced = preference.matches || root.classList.contains('motion-reduced');
    const p = reduced ? 0 : Math.max(0, -section.getBoundingClientRect().top / layout.height);
    const departure = ease(p, .08, .46);
    const opacity = 1 - ease(p, .16, .43);
    first.setAttribute('transform', `translate(${-layout.widthInInk * .28 * departure} ${-layout.heightInInk * .14 * departure})`);
    last.setAttribute('transform', `translate(${layout.widthInInk * .34 * departure} ${layout.heightInInk * .2 * departure})`);
    first.style.opacity = last.style.opacity = opacity;

    const centering = ease(p, .1, .45);
    const x = opening.x + (layout.centerX - opening.x) * centering;
    const y = opening.y + (layout.centerY - opening.y) * centering;
    const zoom = Math.pow(layout.maxZoom, ease(p, .11, .68));
    eye.setAttribute('transform', `translate(${x} ${y}) scale(${zoom}) translate(${-opening.x} ${-opening.y})`);

    section.style.setProperty('--hero-copy-opacity', 1 - ease(p, .06, .25));
    section.style.setProperty('--hero-paper-opacity', 1 - ease(p, .14, .58));
    section.style.setProperty('--hero-film-scale', 1 + .15 * ease(p, .08, .7));
  }

  function schedule() {
    if (!frame && visible && !suspended && !document.hidden && !dialogOpen) frame = requestAnimationFrame(render);
  }

  function invalidate() {
    layout = null;
    schedule();
  }

  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    schedule();
  }).observe(scene);
  const size = new ResizeObserver(invalidate);
  for (const element of [scene, lettering, scene.querySelector('.hero-film-bottom')]) size.observe(element);
  new MutationObserver(invalidate).observe(root, {attributes: true, attributeFilter: ['class']});
  new MutationObserver(() => {
    dialogOpen = Boolean(document.querySelector('dialog[open]'));
    schedule();
  }).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['open']});
  preference.addEventListener('change', invalidate);
  document.addEventListener('crlanguage', invalidate);
  document.addEventListener('visibilitychange', schedule);
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', invalidate);
  window.addEventListener('pagehide', () => { suspended = true; });
  window.addEventListener('pageshow', () => { suspended = false; invalidate(); });
})();
