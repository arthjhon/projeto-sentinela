import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { usePageMeta } from '../../hooks/usePageMeta';
import { useNoIndex } from '../../hooks/useNoIndex';
import Sururu from '../../components/public/Sururu';
import '../../components/Hero.css'; // .hero-btn
import './PublicNotFoundPage.css';

// Endereço público desconhecido. O nginx responde 200 para qualquer rota (SPA),
// então o noindex evita que buscadores indexem endereços quebrados.
const PublicNotFoundPage = () => {
  const { pathname } = useLocation();
  usePageMeta('Página não encontrada — Projeto Sentinela');

  useNoIndex('noindex');

  return (
    // Tela cheia com a ilustração do farol ao fundo, como o hero da Home.
    // No centro, o "404" grande com o sururuzinho no lugar do zero.
    <section className="not-found-public">
      <div className="not-found-content">
        <p className="not-found-code">Erro 404</p>
        <div className="not-found-cena" aria-hidden="true">
          <span className="not-found-digito">4</span>
          <span className="not-found-palco"><Sururu className="sururu-404" /></span>
          <span className="not-found-digito">4</span>
        </div>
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
