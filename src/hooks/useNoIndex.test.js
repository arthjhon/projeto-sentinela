import { describe, it, expect } from 'vitest';
import { addRobotsMeta } from './useNoIndex';

// document mínimo: só o que addRobotsMeta usa.
function fakeDocument() {
  const head = { children: [], appendChild(el) { this.children.push(el); el.parent = this; } };
  return {
    head,
    createElement: (tag) => ({ tag, remove() { head.children = head.children.filter((c) => c !== this); } }),
  };
}

describe('addRobotsMeta', () => {
  it('põe <meta name="robots"> com noindex, nofollow por padrão', () => {
    const doc = fakeDocument();
    addRobotsMeta(doc);
    expect(doc.head.children).toHaveLength(1);
    expect(doc.head.children[0]).toMatchObject({ tag: 'meta', name: 'robots', content: 'noindex, nofollow' });
  });

  it('aceita outro conteúdo (a 404 usa só noindex)', () => {
    const doc = fakeDocument();
    addRobotsMeta(doc, 'noindex');
    expect(doc.head.children[0].content).toBe('noindex');
  });

  it('a limpeza remove a meta ao sair da tela', () => {
    const doc = fakeDocument();
    const cleanup = addRobotsMeta(doc);
    cleanup();
    expect(doc.head.children).toHaveLength(0);
  });
});
