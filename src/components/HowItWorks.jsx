import React, { useEffect, useRef } from 'react';
import { Waves, RadioTower, Database, LayoutDashboard } from 'lucide-react';
import './HowItWorks.css';

// "Como funciona": o caminho do dado, da água até a tela, em quatro passos.
// Texto fiel ao que existe hoje (ESP32 + MQTT, servidor na UMJ, selos por
// faixa de referência no /monitoramento); nada de alerta ou rede que ainda
// não esteja em produção.
const PASSOS = [
  {
    Icon: Waves,
    titulo: 'A boia mede',
    texto: 'Na lagoa, os sensores da boia medem temperatura, pH e turbidez da água.',
  },
  {
    Icon: RadioTower,
    titulo: 'Transmite',
    texto: 'O microcontrolador ESP32 envia cada leitura pela internet via MQTT, um protocolo leve feito para IoT.',
  },
  {
    Icon: Database,
    titulo: 'Registra',
    texto: 'As leituras chegam ao servidor do projeto, que guarda todo o histórico da boia.',
  },
  {
    Icon: LayoutDashboard,
    titulo: 'Mostra',
    texto: 'No monitoramento, cada indicador aparece com um selo que indica se está dentro da faixa de referência.',
  },
];

// O traço tem de ir do centro do 1º ícone ao centro do último (no celular,
// vertical, não pode descer até o fim do texto do último passo). Mede e passa
// em --line-left/--line-right/--line-bottom; o pacote e o pisca dos ícones
// dependem disso para ficarem sincronizados.
function useLineEnd() {
  const trackRef = useRef(null);
  useEffect(() => {
    const track = trackRef.current;
    if (!track || typeof window.ResizeObserver !== 'function') return undefined;
    const update = () => {
      const icons = track.querySelectorAll('.how-icon');
      const first = icons[0];
      const last = icons[icons.length - 1];
      if (!first || !last) return;
      const t = track.getBoundingClientRect();
      const a = first.getBoundingClientRect();
      const z = last.getBoundingClientRect();
      const px = v => `${Math.max(0, Math.round(v))}px`;
      track.style.setProperty('--line-left', px(a.left + a.width / 2 - t.left));
      track.style.setProperty('--line-right', px(t.right - (z.left + z.width / 2)));
      track.style.setProperty('--line-bottom', px(t.bottom - (z.top + z.height / 2)));
    };
    const ro = new window.ResizeObserver(update);
    ro.observe(track);
    update();
    return () => ro.disconnect();
  }, []);
  return trackRef;
}

const HowItWorks = () => {
  const trackRef = useLineEnd();

  return (
    <section id="como-funciona" className="how-section section-container">
      <div className="section-header how-header" data-reveal>
        <h2 className="how-title">Como funciona</h2>
        <p className="how-subtitle">Da água da lagoa até a sua tela, em quatro etapas.</p>
      </div>

      <div className="how-track" ref={trackRef}>
        {/* Traço que liga os passos: desenha-se ao aparecer e depois um
            "pacote" percorre o caminho; cada ícone acende quando ele passa
            (CSS em HowItWorks.css, gatilho = .is-revealed do useReveal). */}
        <div className="how-line" data-reveal="line" aria-hidden="true" />
        <ol className="how-steps">
          {PASSOS.map((passo, i) => {
            const Icon = passo.Icon;
            return (
              <li key={passo.titulo} className="how-step" data-reveal style={{ '--reveal-i': i }}>
                <div className="how-icon" aria-hidden="true">
                  <Icon />
                  <span className="how-num">{i + 1}</span>
                </div>
                <h3 className="how-step-title">{passo.titulo}</h3>
                <p className="how-step-text">{passo.texto}</p>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default HowItWorks;
