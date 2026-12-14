import React, { useEffect, useRef, useState } from 'react';
import './Sururu.css';

// O sururuzinho, mascote do Sentinela, sentado no filete branco acima do
// título das páginas internas (fica dentro do <h1>, que é a referência de
// posição; o filete é o ::before do título). É decorativo (aria-hidden):
// - ao abrir a página, cai fechado e girando, quica e abre a casca;
// - inclina para o lado do cursor e os olhinhos acompanham o cursor;
// - mouse chega nele: pulinho, fecha a casca e abre de novo;
// - clique/toque: fecha a casca; outro clique abre (e abre sozinho em 3 s);
// - nos títulos, dá para arrastá-lo pelo filete e levantá-lo: solto no ar,
//   fecha a casca para se proteger, cai de volta no filete, quica e abre;
// - sem ninguém mexer por 20 s, tira uma soneca (fecha e solta "z z z");
//   qualquer movimento o acorda;
// - sempre que abre a casca, sobem bolhinhas;
// - sempre que abre a casca: acena e o sinal amarelo aparece.
// A imagem aberta é feita de camadas (corpo e casca, íris, mão, sinal amarelo)
// para os olhos, a mão e o sinal se mexerem separados.
// Quem pediu menos movimento ao sistema vê o mascote parado, de casca aberta.
const INCLINACAO_MAX = 14; // graus
const OLHAR_MAX = 2.2; // px que a íris anda no tamanho de 64px (cresce junto)
// Centro dos olhos dentro do quadro do mascote (fração da largura/altura).
const OLHOS_X = 0.46;
const OLHOS_Y = 0.51;
const ABRE_SOZINHO_MS = 3000; // casca fechada pelo clique abre sozinha
const ARRASTO_MIN = 4; // px de movimento para contar como arrasto, não clique
const ALTURA_MAX = 150; // px que dá para levantá-lo acima do filete
const GRAVIDADE = 2500; // px/s², para o tempo da queda ao soltá-lo no ar
const SONECA_MS = 20000; // sem atividade por este tempo, ele dorme
const ATIVIDADE = ['pointermove', 'pointerdown', 'keydown', 'scroll', 'touchstart'];

// Qual animação termina leva a qual estado seguinte.
const PROXIMO = {
  sururuQueda: 'aceno',
  sururuPulinho: 'aceno',
  sururuAbre: 'aceno',
  sururuBrilho: null, // o sinal amarelo é o último passo do aceno
};

// Quem pediu menos movimento: troca de estado sem animação (a animação de
// abrir nunca terminaria, então abre direto).
const semMovimento = () => !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// Quanto o mascote pode andar para cada lado: metade do filete (60% do
// título, até 380px) menos metade do mascote, com uma folga pela margem
// transparente da imagem.
function limite(el) {
  const titulo = el.parentElement;
  const filete = Math.min(380, titulo.clientWidth * 0.6);
  return Math.max(0, filete / 2 - el.offsetWidth / 2 + 6);
}

// className: variação de tamanho/lugar (ex.: 'sururu-404', na página 404).
// cairAoAparecer: espera escondido e só cai quando entra na tela (para
// lugares longe do topo, como o card do fim da Home).
export default function Sururu({ className = '', cairAoAparecer = false }) {
  const ref = useRef(null);
  // 'espera' (fora da tela) | 'queda' | 'aceno' | 'pulinho' | 'fechado' |
  // 'abrindo' | 'dormindo' | 'protegido' (caindo, casca fechada) | null
  const [acao, setAcao] = useState(() => (
    cairAoAparecer && typeof IntersectionObserver !== 'undefined' ? 'espera' : 'queda'
  ));
  // Arrasto no filete (só nos títulos, onde há filete: sem className).
  const arrastavel = !className;
  const arrasto = useRef({ ativo: false, moveu: false, x0: 0, y0: 0, base: 0, x: 0, y: 0, max: 0, ultimoX: 0 });
  const [arrastando, setArrastando] = useState(false);
  const [pousando, setPousando] = useState(false);
  const [caindo, setCaindo] = useState(false);
  const timers = useRef([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  // Fechado pelo clique: abre sozinho depois de ABRE_SOZINHO_MS.
  useEffect(() => {
    if (acao !== 'fechado') return undefined;
    const t = setTimeout(() => setAcao(semMovimento() ? null : 'abrindo'), ABRE_SOZINHO_MS);
    return () => clearTimeout(t);
  }, [acao]);

  // Soneca: parado (null) e sem atividade na página por SONECA_MS, dorme.
  // Dormindo, qualquer atividade o acorda (abre a casca e acena).
  useEffect(() => {
    if (acao !== null && acao !== 'dormindo') return undefined;
    const opcoes = { passive: true };
    if (acao === 'dormindo') {
      const acordar = () => setAcao(semMovimento() ? null : 'abrindo');
      ATIVIDADE.forEach(ev => window.addEventListener(ev, acordar, opcoes));
      return () => ATIVIDADE.forEach(ev => window.removeEventListener(ev, acordar, opcoes));
    }
    let ultima = Date.now();
    const marcar = () => { ultima = Date.now(); };
    ATIVIDADE.forEach(ev => window.addEventListener(ev, marcar, opcoes));
    const relogio = setInterval(() => {
      if (Date.now() - ultima >= SONECA_MS) setAcao('dormindo');
    }, 1000);
    return () => {
      clearInterval(relogio);
      ATIVIDADE.forEach(ev => window.removeEventListener(ev, marcar, opcoes));
    };
  }, [acao]);

  // Se a tela mudar de largura, mantém o mascote dentro do filete.
  useEffect(() => {
    if (!arrastavel) return undefined;
    const ajustar = () => {
      const el = ref.current;
      const a = arrasto.current;
      if (!el || !a.x) return;
      a.x = Math.max(-limite(el), Math.min(limite(el), a.x));
      el.style.setProperty('--sururu-x', `${a.x}px`);
    };
    window.addEventListener('resize', ajustar);
    return () => window.removeEventListener('resize', ajustar);
  }, [arrastavel]);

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
        // enquanto é arrastado, a inclinação vem do movimento (ver soltar/arrastar)
        if (!arrasto.current.moveu) {
          const graus = Math.max(-INCLINACAO_MAX, Math.min(INCLINACAO_MAX, dx / 40));
          el.style.setProperty('--sururu-inclina', `${graus.toFixed(1)}deg`);
        }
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

  // Arrastar: na horizontal fica preso às pontas do filete; na vertical dá
  // para levantá-lo (até ALTURA_MAX), nunca abaixo da linha. Enquanto é
  // carregado, inclina para onde vai. Solto no ar, cai de volta (is-caindo,
  // tempo de queda livre) e quica ao tocar a linha (is-pousando).
  const segurar = (e) => {
    if (!arrastavel || e.button !== 0 || caindo) return;
    const a = arrasto.current;
    Object.assign(a, { ativo: true, moveu: false, x0: e.clientX, y0: e.clientY, base: a.x, y: 0, max: limite(ref.current), ultimoX: e.clientX });
    ref.current.setPointerCapture?.(e.pointerId);
  };
  const arrastar = (e) => {
    const a = arrasto.current;
    if (!a.ativo) return;
    const dx = e.clientX - a.x0;
    const dy = e.clientY - a.y0;
    if (!a.moveu) {
      if (Math.hypot(dx, dy) < ARRASTO_MIN) return;
      a.moveu = true;
      setArrastando(true);
    }
    const el = ref.current;
    a.x = Math.max(-a.max, Math.min(a.max, a.base + dx));
    el.style.setProperty('--sururu-x', `${a.x.toFixed(1)}px`);
    a.y = Math.max(-ALTURA_MAX, Math.min(0, dy));
    el.style.setProperty('--sururu-y', `${a.y.toFixed(1)}px`);
    const vel = e.clientX - a.ultimoX;
    a.ultimoX = e.clientX;
    el.style.setProperty('--sururu-inclina', `${Math.max(-18, Math.min(18, vel * 1.5)).toFixed(1)}deg`);
  };
  const soltar = () => {
    const a = arrasto.current;
    if (!a.ativo) return;
    a.ativo = false;
    if (!a.moveu) return;
    const el = ref.current;
    setArrastando(false);
    el.style.setProperty('--sururu-inclina', '0deg');
    const altura = -a.y;
    a.y = 0;
    el.style.setProperty('--sururu-y', '0px');
    if (altura < 8) { setPousando(true); return; }
    // queda livre: t = raiz(2h/g). Fecha a casca ao ser solto (para não se
    // machucar), quica ao tocar a linha e só depois abre (e acena).
    const ms = Math.round(Math.sqrt((2 * altura) / GRAVIDADE) * 1000);
    el.style.setProperty('--sururu-queda', `${ms}ms`);
    setAcao('protegido');
    setCaindo(true);
    timers.current.push(setTimeout(() => { setCaindo(false); setPousando(true); }, ms));
    timers.current.push(setTimeout(() => setAcao(semMovimento() ? null : 'abrindo'), ms + 450));
  };

  // Clique: fecha a casca; com ela fechada, abre (e segue para o aceno).
  // Um arrasto não conta como clique.
  const clicar = () => {
    const a = arrasto.current;
    if (a.moveu) { a.moveu = false; return; }
    if (acao === null || acao === 'aceno' || acao === 'pulinho') setAcao('fechado');
    else if (acao === 'fechado' || acao === 'dormindo') setAcao(semMovimento() ? null : 'abrindo');
  };

  return (
    <span
      ref={ref}
      className={`sururu${className ? ` ${className}` : ''}${acao ? ` is-${acao}` : ''}${arrastavel ? ' sururu-arrasta' : ''}${arrastando ? ' is-arrastando' : ''}${pousando ? ' is-pousando' : ''}${caindo ? ' is-caindo' : ''}`}
      aria-hidden="true"
      // As animações vão até o fim mesmo se o mouse sair no meio (por isso
      // são disparadas aqui e não com :hover). Toque fica só com o clique.
      onPointerEnter={(e) => { if (acao === null && e.pointerType === 'mouse') setAcao('pulinho'); }}
      onClick={clicar}
      onPointerDown={segurar}
      onPointerMove={arrastar}
      onPointerUp={soltar}
      onPointerCancel={soltar}
      onAnimationEnd={(e) => { if (e.animationName === 'sururuPouso') setPousando(false); }}
    >
      <span className="sururu-img" onAnimationEnd={fimDaAnimacao}>
        <span className="sururu-olhos"><span className="sururu-iris" /></span>
        <span className="sururu-mao" />
        <span className="sururu-brilho" />
      </span>
      {/* bolhinhas que sobem quando a casca abre e o "z z z" da soneca */}
      <span className="sururu-bolhas"><i /><i /><i /></span>
      <span className="sururu-zzz"><i>z</i><i>z</i><i>z</i></span>
    </span>
  );
}
