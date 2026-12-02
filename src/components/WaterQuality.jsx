import React from 'react';
import { Link } from 'react-router-dom';
import { Thermometer, Beaker, CloudFog, Wind, Waves } from 'lucide-react';
import './WaterQuality.css';

// Seção explicativa: o que importa na saúde do estuário e por quê. Não mostra
// leitura nem status — a telemetria real fica em /monitoramento. Faixas de
// referência: pH, OD e salinidade da CONAMA 357 (águas salobras); temperatura
// e turbidez são critério do projeto (fontes em /entenda). Visual do protótipo de dez/2026:
// medido = ciano com borda degradê; planejado = amarelo com borda tracejada.
const WaterQuality = () => {
  const monitored = [
    {
      id: 'temperatura',
      title: 'Temperatura',
      range: '22 – 30 °C',
      icon: <Thermometer />,
      desc: 'Regula o metabolismo do sururu e quanto oxigênio a água consegue reter. Acima de 30 °C, o estresse da fauna aumenta.'
    },
    {
      id: 'ph',
      title: 'pH da Água',
      range: '6,5 – 8,5',
      icon: <Beaker />,
      desc: 'Fora dessa faixa, a formação das conchas dos moluscos e o equilíbrio químico da água ficam comprometidos.'
    },
    {
      id: 'turbidez',
      title: 'Turbidez',
      range: 'até 40 NTU',
      icon: <CloudFog />,
      desc: 'Partículas em suspensão bloqueiam a luz e denunciam assoreamento, chuvas intensas ou despejos nas lagoas.'
    },
  ];

  // Sensores comprados no plano do Centelha (itens C1 e C2). Coliformes ficam
  // de fora: é análise de laboratório, não sensor da boia.
  const planned = [
    {
      id: 'od',
      title: 'Oxigênio Dissolvido',
      range: '≥ 5 mg/L',
      icon: <Wind />,
      desc: 'Sensor óptico. Abaixo disso a fauna aquática sufoca; quedas apontam poluição orgânica e eutrofização.'
    },
    {
      id: 'salinidade',
      title: 'Condutividade e Salinidade',
      range: '0,5 – 30 ‰',
      icon: <Waves />,
      desc: 'A mistura de água doce e do mar define o estuário; o sururu depende dessa faixa salobra.'
    },
  ];

  return (
    <section id="water-quality" className="water-quality-section section-container">
      <div className="section-header" data-reveal>
        <h2 className="wq-title">O que observamos no estuário</h2>
        <p className="wq-subtitle">
          Os indicadores que definem a saúde das lagoas e do sururu. Três deles já são medidos pela bóia em tempo real;
          os demais estão planejados para as próximas etapas do projeto.
        </p>
      </div>

      <div className="parameters-grid">
        {monitored.map((param, i) => (
          <div key={param.id} className="parameter-card param-monitored" data-reveal style={{ '--reveal-i': i }}>
            <div className="param-header">
              <div className="param-icon" aria-hidden="true">{param.icon}</div>
              <span className="status-badge badge-monitored">Monitorado pela Bóia</span>
            </div>

            <div className="param-body">
              <h3 className="param-title">{param.title}</h3>
              <div className="param-range">
                <span className="param-range-label">Faixa de referência</span>
                <span className="param-range-value">{param.range}</span>
              </div>
              <p className="param-desc">{param.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <h3 className="planned-heading" data-reveal>Próximos sensores</h3>
      <div className="planned-grid">
        {planned.map((param, i) => (
          <div key={param.id} className="planned-card" data-reveal style={{ '--reveal-i': i }}>
            <div className="param-icon" aria-hidden="true">{param.icon}</div>
            <div className="planned-body">
              <div className="planned-head">
                <h4 className="planned-title">{param.title}</h4>
                <span className="planned-badge">Planejado</span>
              </div>
              <p className="planned-range">
                <span className="param-range-label">Faixa de referência</span> {param.range}
              </p>
              <p className="planned-desc">{param.desc}</p>
            </div>
          </div>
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
