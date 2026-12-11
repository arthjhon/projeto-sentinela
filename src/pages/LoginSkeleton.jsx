import React from 'react';
import './LoginPage.css';
import '../styles/glass.css';
import { Skeleton } from '../components/Skeleton';

// Skeleton da tela de login: o mesmo fundo, card, logo e textos da tela de
// verdade; só o formulário vira blocos (com a altura dos campos e do botão),
// porque enquanto a sessão é conferida quem já está logado vai direto ao
// painel. Fica fora do chunk do LoginPage para servir também de fallback da
// rota (ver RouteLoader em App.jsx).
const LoginSkeleton = ({ label = 'Carregando' }) => (
  <div className="login-container" role="status" aria-label={label}>
    <div className="login-bg-image"></div>

    <div className="login-card glass">
      <div className="login-header">
        <div className="login-logo">
          <img src="/home/logo-contraste.png" alt="Projeto Sentinela" className="login-logo-img login-logo-contraste" />
        </div>
        <h2>Acesso Restrito</h2>
        <p>Painel de Controle · <span className="login-hl">Projeto Sentinela</span></p>
      </div>

      <div className="login-form" aria-hidden="true">
        <Skeleton h={52} r={10} />
        <Skeleton h={52} r={10} />
        <Skeleton className="login-skeleton-btn" h={54} r={10} />
      </div>

      <div className="login-footer">
        <a href="/">← Voltar para a página inicial</a>
      </div>
    </div>
  </div>
);

export default LoginSkeleton;
