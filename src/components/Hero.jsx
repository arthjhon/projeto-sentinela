import React from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';

// Hero do protótipo de dez/2026: ilustração do farol (a mesma do login) de
// ponta a ponta, texto em fonte mono e o menu de vidro por cima.
const Hero = () => {
  return (
    <section className="hero-section">
      <div className="hero-content">
        <h1 className="hero-title animate-fade-in">Projeto Sentinela</h1>
        <p className="hero-subtitle animate-fade-in delay-100">Conservação Mundaú &amp; Manguaba</p>

        <p className="hero-description animate-fade-in delay-200">
          Analisando a qualidade da água e o impacto vital na vida marinha do complexo estuarino-lagunar.
          Dados precisos para preservar nossa biodiversidade e economia local.
        </p>

        <div className="hero-actions animate-fade-in delay-300">
          <Link to="/monitoramento" className="hero-btn hero-btn-primary">
            Acessar monitoramento
          </Link>
          <a href="#about" className="hero-btn hero-btn-secondary">
            Conheça o projeto
          </a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
