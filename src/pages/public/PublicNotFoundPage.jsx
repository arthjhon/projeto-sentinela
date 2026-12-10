import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import '../../components/Hero.css'; // .hero-btn
import './PublicNotFoundPage.css';

// Endereço público desconhecido. O nginx responde 200 para qualquer rota (SPA),
// então o noindex evita que buscadores indexem endereços quebrados.
const PublicNotFoundPage = () => {
  const { pathname } = useLocation();
  usePageMeta('Página não encontrada — Projeto Sentinela');

  useEffect(() => {
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex';
    document.head.appendChild(robots);
    return () => robots.remove();
  }, []);

  return (
    // Tela cheia com a ilustração do farol ao fundo, como o hero da Home
    // (sem parallax nem animação).
    <section className="not-found-public">
      <div className="not-found-content">
        <span className="not-found-icon" aria-hidden="true"><Compass size={40} /></span>
        <p className="not-found-code">404</p>
        <h1>Página não encontrada</h1>
        <p className="not-found-text">
          O endereço <code>{pathname}</code> não existe ou mudou de lugar.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="hero-btn hero-btn-primary">Ir para o início</Link>
          <Link to="/monitoramento" className="hero-btn hero-btn-secondary">Ver o monitoramento</Link>
        </div>
      </div>
    </section>
  );
};

export default PublicNotFoundPage;
