import React from 'react';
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
    texto: 'As leituras chegam ao servidor do projeto, na UMJ, que guarda todo o histórico da boia.',
  },
  {
    Icon: LayoutDashboard,
    titulo: 'Mostra',
    texto: 'No monitoramento, cada indicador aparece com um selo que indica se está dentro da faixa de referência.',
  },
];

const HowItWorks = () => (
  <section id="como-funciona" className="how-section section-container">
    <div className="section-header how-header" data-reveal>
      <h2 className="how-title">Como funciona</h2>
      <p className="how-subtitle">Da água da lagoa até a sua tela, em quatro etapas.</p>
    </div>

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
  </section>
);

export default HowItWorks;
