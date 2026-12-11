import React, { useEffect, useRef, useState } from 'react';
import './Sururu.css';

// O sururuzinho, mascote do Sentinela, sentado no filete branco acima do
// título das páginas internas (fica dentro do <h1>, que é a referência de
// posição; o filete é o ::before do título). É decorativo (aria-hidden):
// - ao abrir a página, cai fechado e girando, quica e abre a casca;
// - inclina para o lado do cursor e os olhinhos acompanham o cursor;
// - mouse chega nele: pulinho, fecha a casca e abre de novo;
// - clique/toque: fecha, gira no ar e abre de novo;
// - sempre que abre a casca: acena e o sinal amarelo aparece.
// A imagem aberta é feita de camadas (corpo e casca, íris, mão, sinal amarelo)
// para os olhos, a mão e o sinal se mexerem separados.
// Quem pediu menos movimento ao sistema vê o mascote parado, de casca aberta.
const INCLINACAO_MAX = 14; // graus
const OLHAR_MAX = 2.2; // px que a íris anda no tamanho de 64px (cresce junto)
// Centro dos olhos dentro do quadro do mascote (fração da largura/altura).
const OLHOS_X = 0.46;
const OLHOS_Y = 0.51;

// Qual animação termina leva a qual estado seguinte.
const PROXIMO = {
  sururuQueda: 'aceno',
  sururuPulinho: 'aceno',
  sururuGiro: 'aceno',
  sururuBrilho: null, // o sinal amarelo é o último passo do aceno
};

// className: variação de tamanho/lugar (ex.: 'sururu-404', na página 404).
// cairAoAparecer: espera escondido e só cai quando entra na tela (para
// lugares longe do topo, como o card do fim da Home).
export default function Sururu({ className = '', cairAoAparecer = false }) {
  const ref = useRef(null);
  // 'espera' (fora da tela) | 'queda' | 'aceno' | 'pulinho' | 'giro' | null (parado)
  const [acao, setAcao] = useState(() => (
    cairAoAparecer && typeof IntersectionObserver !== 'undefined' ? 'espera' : 'queda'
  ));

  // 'espera' -> 'queda' quando pelo menos metade do mascote fica visível.
  useEffect(() => {
    if (acao !== 'espera') return undefined;
    const el = ref.current;
    if (!el) return undefined;
    const obs = new IntersectionObserver(([item]) => {
      if (item.isIntersecting) setAcao('queda');
    }, { threshold: 0.5 });
    obs.observe(el);
    return () => obs.disconnect();
  }, [acao]);

  // Inclina para o lado do cursor e move a íris na direção dele (só com
  // mouse, e sem "reduzir movimento").
  useEffect(() => {
    const el = ref.current;
    const media = window.matchMedia?.('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    if (!el || !media?.matches) return undefined;
    let quadro = 0;
    const mover = (e) => {
      cancelAnimationFrame(quadro);
      quadro = requestAnimationFrame(() => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const graus = Math.max(-INCLINACAO_MAX, Math.min(INCLINACAO_MAX, dx / 40));
        el.style.setProperty('--sururu-inclina', `${graus.toFixed(1)}deg`);
        // olhar: direção do cursor a partir do centro dos olhos; perto do
        // mascote anda menos, a partir de ~120px olha "de canto"
        const ox = e.clientX - (r.left + r.width * OLHOS_X);
        const oy = e.clientY - (r.top + r.height * OLHOS_Y);
        const dist = Math.hypot(ox, oy) || 1;
        const passo = OLHAR_MAX * (r.height / 64) * Math.min(dist / 120, 1);
        el.style.setProperty('--olho-x', `${((ox / dist) * passo).toFixed(2)}px`);
        el.style.setProperty('--olho-y', `${((oy / dist) * passo).toFixed(2)}px`);
      });
    };
    window.addEventListener('pointermove', mover, { passive: true });
    return () => {
      window.removeEventListener('pointermove', mover);
      cancelAnimationFrame(quadro);
    };
  }, []);

  const fimDaAnimacao = (e) => {
    if (e.animationName in PROXIMO) setAcao(PROXIMO[e.animationName]);
  };

  return (
    <span
      ref={ref}
      className={`sururu${className ? ` ${className}` : ''}${acao ? ` is-${acao}` : ''}`}
      aria-hidden="true"
      // As animações vão até o fim mesmo se o mouse sair no meio (por isso
      // são disparadas aqui e não com :hover). Toque fica só com o clique.
      onPointerEnter={(e) => { if (acao === null && e.pointerType === 'mouse') setAcao('pulinho'); }}
      onClick={() => { if (acao === null || acao === 'aceno') setAcao('giro'); }}
    >
      <span className="sururu-img" onAnimationEnd={fimDaAnimacao}>
        <span className="sururu-olhos"><span className="sururu-iris" /></span>
        <span className="sururu-mao" />
        <span className="sururu-brilho" />
      </span>
    </span>
  );
}
