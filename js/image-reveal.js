(() => {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const selector = '.introduction-image img, .craft-feature__image, .feature-image img, .flat-stitch-main-image img, .flat-stitch-gallery img, .eye-detail-gallery img, .work-card__image-wrap img';
  const images = [...document.querySelectorAll(selector)];
  const played = new WeakSet(), pending = new Set();
  let settleTimer;
  function schedule() {
    clearTimeout(settleTimer);
    settleTimer = setTimeout(playVisible, 180);
  }
  function playVisible() {
    if (document.hidden) return;
    if (getComputedStyle(document.body).overflow === 'hidden') { schedule(); return; }
    pending.forEach(img => {
      const r = img.getBoundingClientRect();
      const headerBottom = document.querySelector('.header')?.getBoundingClientRect().bottom || 0;
      const visibleHeight = Math.min(innerHeight, r.bottom) - Math.max(headerBottom, r.top);
      if (visibleHeight < Math.min(r.height * .15, 90) || r.right <= 0 || r.left >= innerWidth || !img.naturalWidth) return;
      played.add(img); pending.delete(img); observer.unobserve(img);
      if (reduced.matches) return;
      const keyframes = [{ translate: '0 24px' }, { translate: '0 0' }];
      const timing = { duration: 1100, easing: 'cubic-bezier(.25, .65, .3, 1)' };
      img.animate(keyframes, timing);
      const badge = document.querySelectorAll('.emb-zoom-badge')[images.indexOf(img)];
      if (badge) badge.animate(keyframes, timing);
    });
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !played.has(entry.target)) pending.add(entry.target);
      else pending.delete(entry.target);
    });
    schedule();
  }, { threshold: [0, .08, .15], rootMargin: '0px 0px -16px 0px' });
  images.forEach(img => {
    observer.observe(img);
    img.addEventListener('load', schedule, { once: true });
  });
  document.addEventListener('scroll', schedule, { passive: true, capture: true });
  document.addEventListener('visibilitychange', schedule);
})();
