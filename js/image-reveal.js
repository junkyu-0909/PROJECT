(() => {
  'use strict';
  if (!('IntersectionObserver' in window)) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  if (reduced.matches) return;
  const selector = '.introduction-image img, .craft-feature__image, .feature-image img, .flat-stitch-main-image img, .flat-stitch-gallery img, .eye-detail-gallery img, .work-card__image-wrap img';
  const images = [...document.querySelectorAll(selector)];
  const played = new WeakSet();
  function reveal(img) {
    if (played.has(img)) return;
    played.add(img);
    observer.unobserve(img);
    if (reduced.matches) return;
    img.classList.add('emb-image-reveal');
    const finish = () => {
      img.classList.remove('emb-image-reveal');
      // Reposition the existing magnifier badge after the image settles.
      window.dispatchEvent(new Event('resize'));
    };
    img.addEventListener('animationend', finish, { once: true });
    // Keep the badge in step with the image without changing image layout.
    const index = images.indexOf(img);
    const badge = document.querySelectorAll('.emb-zoom-badge')[index];
    if (badge) badge.animate(
      [{ translate: '0 18px', opacity: .15 }, { translate: '0 0', opacity: 1 }],
      { duration: 800, easing: 'cubic-bezier(.22, 1, .36, 1)' }
    );
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting && entry.intersectionRatio >= .08 && entry.target.complete && entry.target.naturalWidth) reveal(entry.target);
    });
  }, { threshold: [.08], rootMargin: '0px 0px -24px 0px' });
  images.forEach(img => {
    observer.observe(img);
    if (!img.complete) img.addEventListener('load', () => {
      if (played.has(img)) return;
      observer.unobserve(img);
      observer.observe(img);
    }, { once: true });
  });
})();
