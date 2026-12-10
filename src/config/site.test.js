import { describe, it, expect } from 'vitest';
import { isLinksHost } from './site';

describe('isLinksHost', () => {
  it.each([
    ['links.sentinela.eco.br', true],
    ['LINKS.sentinela.eco.br', true],
    ['sentinela.eco.br', false],
    ['www.sentinela.eco.br', false],
    ['sentinela.arthlabs.dev', false],
    ['mylinks.example.com', false],
    ['localhost', false],
    ['', false],
    [undefined, false],
  ])('%s -> %s', (host, esperado) => {
    expect(isLinksHost(host)).toBe(esperado);
  });
});
