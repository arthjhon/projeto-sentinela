import React from 'react';
import { Waves, RadioTower, Database, MonitorCheck } from 'lucide-react';
import './HowItWorks.css';

// "Como funciona" — Figma dez/2026: o caminho do dado, da água até a tela,
// em quatro passos ligados por um traço luminoso.
const PASSOS = [
  {
    Icon: Waves,
    titulo: <>A boia <span className="how-hl">mede</span></>,
    chave: 'mede',
    texto: 'Na lagoa, os sensores da boia medem temperatura, pH e turbidez da água.',
  },
  {
    Icon: RadioTower,
    titulo: 'Transmite',
    chave: 'transmite',
    texto: 'O microcontrolador ESP32 envia cada leitura pela internet via MQTT, um protocolo leve feito para IoT.',
  },
  {
    Icon: Database,
    titulo: 'Registra',
    chave: 'registra',
    texto: 'As leituras chegam ao servidor do projeto, que guarda tudo o histórico da boia.',
  },
  {
    Icon: MonitorCheck,
    titulo: 'Mostra',
    chave: 'mostra',
    texto: 'No monitoramento, cada indicador aparece com um selo que indica se está dentro da faixa de referência.',
  },
];

const HowItWorks = () => (
  <section id="como-funciona" className="how-section">
    <header className="how-header">
      <h2 className="how-title">
        <span className="how-title-pill">Como <span className="how-hl">funciona</span></span>
      </h2>
      <p className="how-subtitle">
        Da água da lagoa até a sua tela, em <span className="how-hl-yellow">quatro</span> etapas.
      </p>
    </header>

    <ol className="how-steps">
      {PASSOS.map((passo, i) => {
        const { Icon, titulo, chave, texto } = passo;
        return (
        <li key={chave} className="how-step" style={{ '--i': i }}>
          <div className="how-icon" aria-hidden="true">
            <Icon />
            <span className="how-num">{i + 1}</span>
          </div>
          <div className="how-card">
            <h3 className="how-step-title">{titulo}</h3>
            <p className="how-step-text">{texto}</p>
          </div>
        </li>
        );
      })}
    </ol>
  </section>
);

export default HowItWorks;
