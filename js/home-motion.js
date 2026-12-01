(() => {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  if (reducedMotion.matches || !('IntersectionObserver' in window)
      || typeof Element.prototype.animate !== 'function') return;

  const pending = new Map();
  const viewportEdges = new WeakMap();
  const active = new Set();
  let observer;

  function complete(animation) {
    animation.cancel();
    active.delete(animation);
  }

  function play(element) {
    const animation = pending.get(element);
    if (!animation) return;
    pending.delete(element);
    observer?.unobserve(element);
    animation.play();
  }

  function observePending() {
    observer?.disconnect();
    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) play(entry.target);
      });
    }, { rootMargin: `0px 0px -${Math.round(window.innerHeight * .1)}px 0px` });
    pending.forEach((_, element) => {
      const rect = element.getBoundingClientRect();
      if (rect.bottom > 0 && rect.top < window.innerHeight * viewportEdges.get(element)) play(element);
      else observer.observe(element);
    });
  }

  function reveal(element, { duration = 1000, delay = 150, offset = 100, scale = 1, viewportEdge = .9 } = {}) {
    if (!element || !element.getClientRects().length) return;
    const rect = element.getBoundingClientRect();
    // Content above an initial anchor stays visible when returning to it.
    if (rect.bottom <= 0) return;
    viewportEdges.set(element, viewportEdge);

    // Sample the same outQuart curve used by Projects, without adding a library.
    const frames = Array.from({ length: 41 }, (_, index) => {
      const progress = index / 40;
      const remaining = (1 - progress) ** 4;
      return {
        offset: progress,
        opacity: 1 - remaining,
        transform: `translateY(${offset * remaining}px) scale(${1 - (1 - scale) * remaining})`,
      };
    });
    const animation = element.animate(frames, { duration, delay, easing: 'linear', fill: 'both' });
    animation.pause();
    animation.currentTime = 0;
    active.add(animation);
    animation.onfinish = () => complete(animation);

    if (rect.top < window.innerHeight * viewportEdge) animation.play();
    else pending.set(element, animation);
  }

  reveal(document.querySelector('#hero-title'));
  reveal(document.querySelector('.hero-art'), { duration: 900, delay: 150, offset: 0, scale: .96 });
  reveal(document.querySelector('.hero-copy p'), { duration: 450, delay: 250, offset: 12 });
  reveal(document.querySelector('.hero-copy .action'), { duration: 450, delay: 320, offset: 12 });
  document.querySelectorAll('.hero-stats > div').forEach((element, index) => {
    reveal(element, { duration: 400, delay: 350 + index * 70, offset: 0 });
  });
  document.querySelectorAll('.toolkit > li').forEach((element, index) => {
    reveal(element, { duration: 400, delay: 400 + index * 70, offset: 0, viewportEdge: 1 });
  });
  const headingSelector = document.querySelector('#hero-title') ? 'main h2, .site-footer h2' : '.site-footer h2';
  document.querySelectorAll(headingSelector).forEach((element) => reveal(element));
  observePending();

  function showAll() {
    observer.disconnect();
    active.forEach((animation) => complete(animation));
    pending.clear();
  }

  reducedMotion.addEventListener('change', (event) => {
    if (event.matches) showAll();
  });
  window.addEventListener('pagehide', showAll, { once: true });
  window.addEventListener('resize', observePending);
  document.addEventListener('focusin', (event) => {
    pending.forEach((animation, element) => {
      if (element.contains(event.target)) {
        observer.unobserve(element);
        pending.delete(element);
        complete(animation);
      }
    });
  });
})();
