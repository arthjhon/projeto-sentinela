import { useEffect } from 'react';

// Scroll trigger do site público: títulos de seção e cards entram suaves
// (sobem, saem do blur e ganham opacidade) quando aparecem na tela, uma vez
// só. Itens da mesma grade entram em cascata. Sem animação para quem pediu
// "reduzir movimento" — aí nada é escondido.
const ALVOS = [
  // Home
  '.about-header', '.about-card', '.about-stats',
  '.how-header', '.how-step',
  '.wq-header', '.parameter-card', '.planned-heading', '.param-source',
  '.marine-title', '.marine-description', '.impact-item', '.marine-visual',
  '.home-cta-card',
  // Páginas internas
  '.glass', '.sp-section-title', '.section-subtitle', '.supporters-cta',
].join(', ');

// O hero tem o próprio movimento (parallax) e o título das páginas já entra
// com fade; o menu e o rodapé ficam sempre visíveis.
const FORA = '.hero-section, .page-hero, .public-navbar, .site-footer, .pix-toast-area';

const PASSO_MS = 80;   // atraso entre itens que entram juntos
const MAX_PASSOS = 5;  // a cascata não passa de ~400 ms

export function useScrollReveal(containerRef, chave) {
  useEffect(() => {
    const raiz = containerRef.current;
    if (!raiz || typeof IntersectionObserver === 'undefined') return undefined;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    // A cascata conta só os itens que entram juntos (mesmo lote do observer),
    // não a posição na grade: a 2ª fileira começa na hora em que aparece.
    const io = new IntersectionObserver((entradas) => {
      let passo = 0;
      for (const e of entradas) {
        if (!e.isIntersecting) continue;
        e.target.style.setProperty('--reveal-delay', `${Math.min(passo++, MAX_PASSOS) * PASSO_MS}ms`);
        e.target.classList.add('is-visible');
        io.unobserve(e.target);
      }
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    const observados = new WeakSet();
    const marcar = () => {
      // Ordem do documento: o pai é marcado antes dos filhos, e um alvo dentro
      // de outro já animado é pulado (sem animação dupla).
      for (const el of raiz.querySelectorAll(ALVOS)) {
        // Já observado nesta execução, ou já entrou: nada a fazer. (Um
        // .reveal ainda invisível de uma execução anterior — ex.: StrictMode —
        // volta a ser observado.)
        if (observados.has(el) || el.classList.contains('is-visible')) continue;
        if (el.closest(FORA) || el.parentElement?.closest('.reveal')) continue;
        observados.add(el);
        el.classList.add('reveal');
        io.observe(el);
      }
    };

    marcar();
    // Conteúdo que chega depois (dados, skeleton → itens reais).
    let quadro = 0;
    const mo = new MutationObserver(() => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(marcar);
    });
    mo.observe(raiz, { childList: true, subtree: true });

    return () => {
      cancelAnimationFrame(quadro);
      mo.disconnect();
      io.disconnect();
    };
  }, [containerRef, chave]);
}
