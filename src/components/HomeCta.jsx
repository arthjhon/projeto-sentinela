import React from 'react';
import { Link } from 'react-router-dom';
import Sururu from './public/Sururu';
import './HomeCta.css';

// Fecho da home (Figma dez/2026): convite para acompanhar ou apoiar.
const HomeCta = () => (
  <section className="home-cta">
    <div className="home-cta-card">
      {/* o sururuzinho no lugar do balão de conversa; cai quando o card aparece */}
      <span className="home-cta-icon"><Sururu className="sururu-cta" cairAoAparecer /></span>
      <h2 className="home-cta-title">Quer acompanhar ou apoiar o projeto?</h2>
      <p className="home-cta-text">
        Veja as leituras da boia no monitoramento ou ajude o sentinela a chegar às lagoas Mundaú e Manguaba.
      </p>
      <div className="home-cta-actions">
        <Link to="/monitoramento" className="home-cta-btn home-cta-btn-glass">Ver monitoramento</Link>
        <Link to="/apoie" className="home-cta-btn home-cta-btn-yellow">Apoie a causa</Link>
      </div>
    </div>
  </section>
);

export default HomeCta;
