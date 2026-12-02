import { useEffect, useRef } from 'react';

// Revela ao rolar os elementos marcados com [data-reveal] dentro de um
// container: cada um ganha .is-revealed na primeira vez que entra na tela (a
// animação está em App.css). O container só recebe .reveal-on quando isto
// roda, então sem JS nada fica escondido. Sem IntersectionObserver ou com
// "reduzir movimento", revela tudo de uma vez.
export function attachReveal(root, { rootMargin = '0px 0px -12% 0px', threshold = 0.12 } = {}, win = window) {
  const targets = [...root.querySelectorAll('[data-reveal]')];
  const reduce = typeof win.matchMedia === 'function'
    && win.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (reduce || typeof win.IntersectionObserver !== 'function') {
    targets.forEach(el => el.classList.add('is-revealed'));
    return () => {};
  }

  root.classList.add('reveal-on');
  const observer = new win.IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-revealed');
      observer.unobserve(entry.target);
    });
  }, { rootMargin, threshold });

  targets.forEach(el => observer.observe(el));
  return () => observer.disconnect();
}

export function useReveal() {
  const ref = useRef(null);
  useEffect(() => (ref.current ? attachReveal(ref.current) : undefined), []);
  return ref;
}
