import { describe, it, expect, vi } from 'vitest';
import { attachReveal } from './useReveal';

const el = () => {
  const classes = new Set();
  return { classList: { add: c => classes.add(c), has: c => classes.has(c) } };
};
const rootWith = (targets) => {
  const root = el();
  root.querySelectorAll = (sel) => (sel === '[data-reveal]' ? targets : []);
  return root;
};

describe('attachReveal', () => {
  it('revela tudo de uma vez sem IntersectionObserver e não esconde o container', () => {
    const a = el(); const b = el();
    const root = rootWith([a, b]);
    attachReveal(root, {}, { matchMedia: () => ({ matches: false }) });
    expect(a.classList.has('is-revealed')).toBe(true);
    expect(b.classList.has('is-revealed')).toBe(true);
    expect(root.classList.has('reveal-on')).toBe(false);
  });

  it('com "reduzir movimento" revela tudo mesmo havendo IntersectionObserver', () => {
    const a = el();
    const IO = vi.fn();
    attachReveal(rootWith([a]), {}, { matchMedia: () => ({ matches: true }), IntersectionObserver: IO });
    expect(a.classList.has('is-revealed')).toBe(true);
    expect(IO).not.toHaveBeenCalled();
  });

  it('esconde até entrar na tela, revela uma vez e para de observar', () => {
    let callback;
    const observe = vi.fn(); const unobserve = vi.fn(); const disconnect = vi.fn();
    function IO(cb) { callback = cb; this.observe = observe; this.unobserve = unobserve; this.disconnect = disconnect; }
    const a = el(); const b = el();
    const root = rootWith([a, b]);

    const cleanup = attachReveal(root, {}, { matchMedia: () => ({ matches: false }), IntersectionObserver: IO });
    expect(root.classList.has('reveal-on')).toBe(true);
    expect(observe).toHaveBeenCalledTimes(2);

    callback([{ target: a, isIntersecting: false }]);
    expect(a.classList.has('is-revealed')).toBe(false);

    callback([{ target: a, isIntersecting: true }]);
    expect(a.classList.has('is-revealed')).toBe(true);
    expect(unobserve).toHaveBeenCalledWith(a);
    expect(b.classList.has('is-revealed')).toBe(false);

    cleanup();
    expect(disconnect).toHaveBeenCalled();
  });
});
