(() => {
  const hero = document.querySelector('.hero');
  const header = document.querySelector('.site-header');
  if (!hero || !header) return;

  // Measure the actual header, including changes from fonts and browser zoom.
  const update = () => {
    hero.style.setProperty('--hero-header-size', `${header.getBoundingClientRect().height}px`);
  };
  update();
  if ('ResizeObserver' in window) new ResizeObserver(update).observe(header);
  else window.addEventListener('resize', update);
})();
