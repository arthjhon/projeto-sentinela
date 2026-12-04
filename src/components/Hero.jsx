import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import './Hero.css';

// Hero do Figma (dez/2026): ilustração do farol (a mesma do login) de ponta a
// ponta, texto em Intel One Mono e o menu por cima.
const Hero = () => {
  // Parallax: a ilustração rola mais devagar que a página e o texto sobe e
  // esmaece de leve. Só enquanto o hero está na tela; nada com "reduzir movimento".
  const ref = useRef(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    let quadro = 0;
    const atualizar = () => {
      quadro = 0;
      const y = Math.min(Math.max(window.scrollY, 0), el.offsetHeight);
      el.style.setProperty('--hero-y', String(y));
    };
    const aoRolar = () => { if (!quadro) quadro = requestAnimationFrame(atualizar); };
    atualizar();
    window.addEventListener('scroll', aoRolar, { passive: true });
    return () => {
      window.removeEventListener('scroll', aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <section className="hero-section" ref={ref}>
      <div className="hero-content">
        <h1 className="hero-title animate-fade-in">Projeto Sentinela</h1>
        <p className="hero-subtitle animate-fade-in delay-100">
          Conservação Mundaú <span className="hero-amp">&amp;</span> Manguaba
        </p>
        <p className="hero-description animate-fade-in delay-200">
          Analisando a qualidade da água e o impacto vital na vida marinha do complexo estuarino-lagunar.
          Dados precisos para preservar nossa biodiversidade, economia local e Monitoramento Ambiental.
        </p>
        <div className="hero-actions animate-fade-in delay-300">
          <Link to="/monitoramento" className="hero-btn hero-btn-primary">Acessar monitoramento</Link>
          <a href="#about" className="hero-btn hero-btn-secondary">Conheça o projeto</a>
        </div>
      </div>
    </section>
  );
};

export default Hero;
