import React from 'react';
import { Map, Info } from 'lucide-react';
import './About.css';

const About = () => {
  return (
    <section id="about" className="about-section">
      <div className="about-inner">
        <header className="about-header">
          <h2 className="about-title">O coração de Alagoas</h2>
          <p className="about-subtitle">
            Entenda a importância vital do complexo estuarino-lagunar Mundaú-Manguaba.
          </p>
        </header>

        <div className="about-grid">
          <article className="about-card">
            <h3><Info className="card-icon" aria-hidden="true" /> Nossa Missão</h3>
            <p>
              O Projeto Sentinela dedica-se a monitorar, analisar e relatar a qualidade da água das lagoas Mundaú e Manguaba, protegendo o ecossistema e assegurando o sustento de milhares de famílias que dependem da pesca e da cata do sururu.
            </p>
          </article>

          <article className="about-card">
            <h3><Map className="card-icon" aria-hidden="true" /> O Complexo Estuarino</h3>
            <p>
              Localizado no litoral de Alagoas, este ecossistema abriga uma biodiversidade única. A interação entre as águas doces dos rios e a água salgada do oceano cria o habitat perfeito para o desenvolvimento do sururu (Mytella charruana).
            </p>
          </article>
        </div>

        <div className="about-stats">
          <div className="stat-item">
            <span className="stat-value">1</span>
            <span className="stat-label">Boia protótipo</span>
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
      </div>
    </section>
  );
};

export default About;
