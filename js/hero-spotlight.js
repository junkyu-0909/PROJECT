(() => {
  'use strict';
  const hero = document.querySelector('#home');
  if (!hero || hero.querySelector('.hero-spotlight')) return;
  if (!(CSS.supports('mask-image', 'radial-gradient(black, transparent)') || CSS.supports('-webkit-mask-image', 'radial-gradient(black, transparent)'))) return;
  const layer = document.createElement('div');
  layer.className = 'hero-spotlight';
  layer.setAttribute('aria-hidden', 'true');
  hero.prepend(layer);
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let frame = 0, x = 0, y = 0, tx = 0, ty = 0, last = 0;
  function paint() {
    layer.style.setProperty('--spot-x', x + 'px');
    layer.style.setProperty('--spot-y', y + 'px');
  }
  function tick(now) {
    const delta = last ? Math.min(50, now - last) : 16;
    last = now;
    const factor = reduced.matches ? 1 : 1 - Math.exp(-delta / 55);
    x += (tx - x) * factor;
    y += (ty - y) * factor;
    paint();
    if (Math.abs(tx - x) + Math.abs(ty - y) > .15) frame = requestAnimationFrame(tick);
    else { frame = 0; last = 0; }
  }
  function point(event) {
    const rect = hero.getBoundingClientRect();
    tx = event.clientX - rect.left;
    ty = event.clientY - rect.top;
  }
  hero.addEventListener('pointerenter', event => {
    if (event.pointerType === 'touch') return;
    point(event); x = tx; y = ty; paint();
    layer.classList.add('is-visible');
  });
  hero.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    point(event);
    layer.classList.add('is-visible');
    if (!frame) frame = requestAnimationFrame(tick);
  });
  function hide() {
    layer.classList.remove('is-visible');
    cancelAnimationFrame(frame); frame = 0; last = 0;
  }
  hero.addEventListener('pointerleave', hide);
  window.addEventListener('scroll', hide, { passive: true });
  window.addEventListener('blur', hide);
  window.addEventListener('resize', hide);
})();
