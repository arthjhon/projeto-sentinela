import React from 'react';
import { Link } from 'react-router-dom';
import './HomeCta.css';

// Fecho da home: convite para a próxima ação antes do rodapé. Reaproveita os
// botões do hero (.hero-btn em Hero.css, carregado no mesmo chunk).
const HomeCta = () => (
  <section className="home-cta section-container">
    <div className="home-cta-card" data-reveal="scale">
      <h2 className="home-cta-title">Quer acompanhar ou apoiar o projeto?</h2>
      <p className="home-cta-text">
        Veja as leituras da boia no monitoramento ou ajude o Sentinela a chegar às lagoas Mundaú e Manguaba.
      </p>
      <div className="home-cta-actions">
        <Link to="/monitoramento" className="hero-btn hero-btn-primary">Ver o monitoramento</Link>
        <Link to="/apoie" className="hero-btn hero-btn-secondary">Apoie a causa</Link>
      </div>
    </div>
  </section>
);

export default HomeCta;
