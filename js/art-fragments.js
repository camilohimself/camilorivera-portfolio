/* A little depth on scroll; the composition remains complete without JavaScript. */
(() => {
  'use strict';
  const fragments = [...document.querySelectorAll('[data-fragment-drift]')];
  if (!fragments.length) return;
  const root = document.documentElement;
  const system = matchMedia('(prefers-reduced-motion: reduce)');
  const visible = new Set();
  const calm = () => system.matches || root.classList.contains('motion-reduced');
  const paused = () => document.hidden || document.querySelector('dialog[open]');
  let frame = 0;

  function paint() {
    frame = 0;
    if (calm()) {
      fragments.forEach(fragment => fragment.style.removeProperty('--fragment-y'));
      return;
    }
    if (paused()) return;
    const viewport = innerHeight;
    const compact = innerWidth <= 700;
    const positions = [...visible].map(fragment => {
      const bounds = fragment.parentElement.getBoundingClientRect();
      const progress = Math.max(0, Math.min(1, (viewport - bounds.top) / (viewport + bounds.height)));
      const amplitude = Number(fragment.dataset.fragmentDrift) || 12;
      return [fragment, ((progress - .5) * amplitude * (compact ? .5 : 1)).toFixed(2)];
    });
    positions.forEach(([fragment, offset]) => fragment.style.setProperty('--fragment-y', `${offset}px`));
  }
  function schedule() {
    if (!frame && !calm() && !paused()) frame = requestAnimationFrame(paint);
  }
  function preference() {
    if (calm()) {
      cancelAnimationFrame(frame);
      frame = 0;
      fragments.forEach(fragment => fragment.style.removeProperty('--fragment-y'));
    } else schedule();
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target));
      schedule();
    }, {rootMargin: '100px'});
    fragments.forEach(fragment => observer.observe(fragment));
  } else fragments.forEach(fragment => visible.add(fragment));
  window.addEventListener('scroll', schedule, {passive: true});
  window.addEventListener('resize', schedule, {passive: true});
  window.addEventListener('pageshow', schedule);
  document.addEventListener('visibilitychange', schedule);
  new MutationObserver(schedule).observe(document.body, {subtree: true, attributes: true, attributeFilter: ['open']});
  new MutationObserver(preference).observe(root, {attributes: true, attributeFilter: ['class']});
  system.addEventListener('change', preference);
  preference();
})();
