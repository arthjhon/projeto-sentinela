import React from 'react';
import { Link } from 'react-router-dom';
import { Thermometer, Beaker, CloudFog, Wind, Waves } from 'lucide-react';
import './WaterQuality.css';

// Seção explicativa: o que importa na saúde do estuário e por quê. Não mostra
// leitura nem status — a telemetria real fica em /monitoramento. Visual do
// Figma (dez/2026): medidos em cima (selo em degradê, borda direita
// amarelo → ciano); planejados embaixo (selo e borda direita tracejados).
// Planejados = sensores comprados no plano do Centelha (itens C1 e C2).
// Coliformes ficam de fora: é análise de laboratório, não sensor da boia.
// Fontes das faixas: pH, OD e salinidade da CONAMA 357 (águas salobras);
// temperatura e turbidez são critério do projeto (explicado em /entenda).

const WaterQuality = () => {
  const parameters = [
    {
      id: 'temperatura',
      title: 'Temperatura',
      monitored: true,
      range: '22 – 30 °C',
      icon: <Thermometer />,
      desc: 'Regula o metabolismo do sururu e quanto oxigênio a água consegue reter. Acima de 30 °C, o estresse da fauna aumenta.'
    },
    {
      id: 'ph',
      title: 'pH da Água',
      monitored: true,
      range: '6,5 – 8,5',
      icon: <Beaker />,
      desc: 'Fora dessa faixa, a formação das conchas dos moluscos e o equilíbrio químico da água ficam comprometidos.'
    },
    {
      id: 'turbidez',
      title: 'Turbidez',
      monitored: true,
      range: 'até 40 NTU',
      icon: <CloudFog />,
      desc: 'Partículas em suspensão bloqueiam a luz e denunciam assoreamento, chuvas intensas ou despejos nas lagoas.'
    },
    {
      id: 'od',
      title: 'Oxigênio Dissolvido (OD)',
      monitored: false,
      range: '≥ 5 mg/L',
      icon: <Wind />,
      desc: 'Sensor óptico. Abaixo disso a fauna aquática sufoca; quedas de oxigênio apontam poluição orgânica e eutrofização.'
    },
    {
      id: 'salinidade',
      title: 'Condutividade e Salinidade',
      monitored: false,
      range: '0,5 – 30 ‰',
      icon: <Waves />,
      desc: 'A mistura de água doce e do mar define o estuário; o sururu depende dessa faixa salobra para se desenvolver.'
    }
  ];

  const monitored = parameters.filter(p => p.monitored);
  const planned = parameters.filter(p => !p.monitored);

  return (
    <section id="water-quality" className="water-quality-section">
      <img src="/home/onda-lateral.png" alt="" className="wq-wave wq-wave-left" aria-hidden="true" />
      <img src="/home/onda-lateral.png" alt="" className="wq-wave wq-wave-right" aria-hidden="true" />

      <header className="wq-header">
        <h2 className="wq-title">O que <span className="wq-hl">observamos</span> no estuário</h2>
        <p className="wq-subtitle">
          Os indicadores que definem a saúde das lagoas e do sururu. Três deles já são medidos pela boia em tempo real;
          os demais estão planejados para as próximas etapas do projeto.
        </p>
      </header>

      <div className="parameters-grid">
        {monitored.map((param) => (
          <article key={param.id} className="parameter-card param-monitored">
            <div className="param-header">
              <div className="param-icon" aria-hidden="true">{param.icon}</div>
              <span className="status-badge">Monitorado pela Boia</span>
            </div>
            <h3 className="param-title">{param.title}</h3>
            <span className="param-range-label">Faixa de referência</span>
            <span className="param-range-value">{param.range}</span>
            <p className="param-desc">{param.desc}</p>
          </article>
        ))}
      </div>

      <h3 className="planned-heading">Próximos sensores</h3>

      <div className="parameters-grid">
        {planned.map((param) => (
          <article key={param.id} className="parameter-card param-planned">
            <span className="planned-badge">Planejado</span>
            <div className="planned-head">
              <div className="param-icon" aria-hidden="true">{param.icon}</div>
              <div>
                <h3 className="param-title">{param.title}</h3>
                <span className="param-range-label">Faixa de referência</span>
              </div>
            </div>
            <span className="param-range-value">{param.range}</span>
            <p className="param-desc">{param.desc}</p>
          </article>
        ))}
      </div>

      <p className="param-source">
        Faixas de referência: Resolução CONAMA 357/2005 e critérios do projeto.{' '}
        <Link to="/entenda">Veja de onde vem cada uma →</Link>
      </p>
    </section>
  );
};

export default WaterQuality;
