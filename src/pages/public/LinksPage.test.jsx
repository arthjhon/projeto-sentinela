// @vitest-environment node
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import LinksPage from './LinksPage.jsx';
import { INSTAGRAM, GITHUB_URL } from '../../config/contact';

const render = () => renderToStaticMarkup(<MemoryRouter><LinksPage /></MemoryRouter>);
const anchors = (html) => html.match(/<a\b[^>]*>/g) ?? [];

describe('LinksPage', () => {
  it('lista as páginas públicas do site', () => {
    const html = render();
    for (const href of ['/monitoramento', '/entenda', '/apoie', '/equipe', '/']) {
      expect(html).toContain(`href="${href}"`);
    }
  });

  it('usa os canais de src/config/contact.js', () => {
    const html = render();
    expect(html).toContain(`href="${INSTAGRAM.url}"`);
    expect(html).toContain(`href="${GITHUB_URL}"`);
  });

  it('links externos abrem em nova aba sem expor a página de origem', () => {
    const externos = anchors(render()).filter((a) => /href="https?:/.test(a));
    expect(externos.length).toBeGreaterThan(0);
    for (const a of externos) {
      expect(a).toContain('target="_blank"');
      expect(a).toContain('rel="noopener noreferrer"');
    }
  });

  it('ícones sociais (sem texto visível) têm aria-label', () => {
    const sociais = anchors(render()).filter((a) => a.includes(INSTAGRAM.url) || a.includes(GITHUB_URL));
    expect(sociais).toHaveLength(2);
    for (const a of sociais) expect(a).toMatch(/aria-label="[^"]+"/);
  });

  it('tem um único h1', () => {
    expect(render().match(/<h1\b/g)).toHaveLength(1);
  });

  it('mostra a faixa de apoio do Centelha (edital FAPEAL 06/2026, item 18.4)', () => {
    expect(render()).toContain('/assinatura/apoio-centelha-v1.png');
  });
});
