// Enhance only the FAQ explicitly marked on Home; native details remain the fallback.
document.querySelectorAll('[data-animated-faq]').forEach((details) => {
  const summary = details.querySelector('summary');
  const answer = details.querySelector('.faq-answer');
  if (!summary || !answer || typeof details.animate !== 'function') return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  let expanded = details.open;
  let heightAnimation;
  let answerAnimation;

  summary.addEventListener('click', (event) => {
    event.preventDefault();
    const startHeight = details.getBoundingClientRect().height;
    const answerStyle = getComputedStyle(answer);
    const startOpacity = details.open ? answerStyle.opacity : '0';
    const startTransform = details.open ? answerStyle.transform : 'translateY(-6px)';

    if (heightAnimation) {
      heightAnimation.onfinish = null;
      heightAnimation.cancel();
    }
    answerAnimation?.cancel();

    expanded = !expanded;
    details.dataset.expanded = String(expanded);
    summary.setAttribute('aria-expanded', String(expanded));
    answer.inert = !expanded;

    if (reducedMotion.matches) {
      details.open = expanded;
      return;
    }

    // Keep the answer rendered until closing finishes, so both directions animate.
    details.open = true;
    const style = getComputedStyle(details);
    const closedHeight = summary.getBoundingClientRect().height
      + parseFloat(style.borderTopWidth) + parseFloat(style.borderBottomWidth);
    const endHeight = expanded ? details.getBoundingClientRect().height : closedHeight;
    const options = { duration: 320, easing: 'cubic-bezier(.22, 1, .36, 1)' };

    heightAnimation = details.animate([
      { height: `${startHeight}px` },
      { height: `${endHeight}px` },
    ], options);
    answerAnimation = answer.animate([
      { opacity: startOpacity, transform: startTransform },
      { opacity: expanded ? 1 : 0, transform: expanded ? 'translateY(0)' : 'translateY(-6px)' },
    ], options);

    heightAnimation.onfinish = () => {
      details.open = expanded;
      heightAnimation = null;
      answerAnimation = null;
    };
  });
});
