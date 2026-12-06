// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import TeamPage from './TeamPage.jsx';
import SupportUsPage from './SupportUsPage.jsx';

// O scroll reveal (hooks/useScrollReveal) anima todo .glass ao entrar na tela.
// Um .glass que também tenha entrada própria (animate-fade-in) aparece pela
// animação de carga e, ao rolar até ele, some e entra de novo.
const glassComEntradaPropria = (html) => {
  const doc = html.match(/<[^>]+class="[^"]*\bglass\b[^"]*"[^>]*>/g) ?? [];
  return doc.filter((tag) => /\banimate-fade-in\b|animation-delay/.test(tag));
};

describe.each([
  { nome: 'TeamPage', pagina: TeamPage },
  { nome: 'SupportUsPage', pagina: SupportUsPage },
])('$nome', ({ pagina }) => {
  it('nenhum card .glass tem entrada própria além do scroll reveal', () => {
    const html = renderToStaticMarkup(<MemoryRouter>{React.createElement(pagina)}</MemoryRouter>);
    expect(html).toMatch(/\bglass\b/);
    expect(glassComEntradaPropria(html)).toEqual([]);
  });
});
