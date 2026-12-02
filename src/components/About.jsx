import React from 'react';
import { Map, Info } from 'lucide-react';
import './About.css';

const About = () => {
  return (
    <section id="about" className="about-section section-container">
      <div className="section-header about-header" data-reveal>
        <h2 className="about-title">O coração de Alagoas</h2>
        <p className="about-subtitle">
          Entenda a importância vital do complexo estuarino-lagunar Mundaú-Manguaba.
        </p>
      </div>

      <div className="about-grid">
        <div className="about-card" data-reveal style={{ '--reveal-i': 0 }}>
          <div className="about-card-head">
            <div className="card-icon-wrapper" aria-hidden="true">
              <Info className="card-icon" />
            </div>
            <h3>Nossa Missão</h3>
          </div>
          <p>
            O Projeto Sentinela dedica-se a monitorar, analisar e relatar a qualidade da água das lagoas Mundaú e Manguaba, protegendo o ecossistema e assegurando o sustento de milhares de famílias que dependem da pesca e da cata do sururu.
          </p>
        </div>

        <div className="about-card" data-reveal style={{ '--reveal-i': 1 }}>
          <div className="about-card-head">
            <div className="card-icon-wrapper" aria-hidden="true">
              <Map className="card-icon" />
            </div>
            <h3>O Complexo Estuarino</h3>
          </div>
          <p>
            Localizado no litoral de Alagoas, este ecossistema abriga uma biodiversidade única. A interação entre as águas doces dos rios e a água salgada do oceano cria o habitat perfeito para o desenvolvimento do sururu (Mytella charruana).
          </p>
        </div>
      </div>

      <div className="about-stats" data-reveal="scale">
        <div className="stat-item">
          <span className="stat-value">1</span>
          <span className="stat-label">Bóia protótipo</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">P&amp;D</span>
          <span className="stat-label">Fase atual</span>
        </div>
        <div className="stat-item">
          <span className="stat-value">5</span>
          <span className="stat-label">Parâmetros planejados</span>
        </div>
      </div>
    </section>
  );
};

export default About;
