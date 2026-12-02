import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X, LogIn, Users, HandHeart, Rocket, Activity } from 'lucide-react';
import './PublicNavbar.css';

// Menu público no estilo "liquid glass" do protótipo de dez/2026: transparente
// sobre o hero, links numa cápsula de vidro no centro. No celular volta o
// hambúrguer do protótipo.
const NAV_LINKS = [
  { name: 'O Projeto', path: '/', Icon: Rocket },
  { name: 'Monitoramento', path: '/monitoramento', Icon: Activity },
  { name: 'A Equipe', path: '/equipe', Icon: Users },
];

const PublicNavbar = () => {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const location = useLocation();

  // Ao rolar, a barra ganha um véu escuro atrás do vidro para manter o
  // contraste sobre o conteúdo da página.
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const toggleMenu = () => setIsMobileOpen(open => !open);
  const isActive = (path) => (location.pathname === path ? 'active' : '');

  return (
    <nav className={`public-navbar ${scrolled || isMobileOpen ? 'is-scrolled' : ''}`}>
      <div className="navbar-container">
        <Link to="/" className="navbar-brand" aria-label="Projeto Sentinela — início">
          <img src="/sentinela-escudo.svg" alt="" className="navbar-logo" width="32" height="40" />
          <span className="navbar-wordmark" aria-hidden="true">
            <span>Projeto</span>
            <strong>Sentinela</strong>
          </span>
        </Link>

        <ul className="nav-links glass-pill desktop-only">
          {NAV_LINKS.map((link) => {
            const Icon = link.Icon;
            return (
              <li key={link.path}>
                <Link
                  to={link.path}
                  className={`nav-link ${isActive(link.path)}`}
                  aria-current={isActive(link.path) ? 'page' : undefined}
                >
                  <Icon size={16} aria-hidden="true" />
                  {link.name}
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="nav-actions desktop-only">
          <Link to="/apoie" className="nav-btn-apoie">
            <HandHeart size={16} aria-hidden="true" /> Apoie a causa
          </Link>
          <Link to="/login" className="nav-btn-admin glass-pill">
            <LogIn size={15} aria-hidden="true" /> Área da equipe
          </Link>
        </div>

        <div className="nav-mobile-actions mobile-only">
          <Link to="/apoie" className="nav-btn-apoie">
            <HandHeart size={16} aria-hidden="true" /> Apoie
          </Link>
          <button
            type="button"
            className="mobile-toggle glass-pill"
            onClick={toggleMenu}
            aria-label={isMobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={isMobileOpen}
            aria-controls="public-mobile-menu"
          >
            {isMobileOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {isMobileOpen && (
        <div id="public-mobile-menu" className="mobile-menu glass-pill">
          <ul className="mobile-nav-links">
            {NAV_LINKS.map((link) => {
              const Icon = link.Icon;
              return (
                <li key={link.path}>
                  <Link to={link.path} className={`nav-link ${isActive(link.path)}`} onClick={toggleMenu}>
                    <Icon size={18} aria-hidden="true" /> {link.name}
                  </Link>
                </li>
              );
            })}
            <li>
              <Link to="/apoie" className="nav-link" onClick={toggleMenu}>
                <HandHeart size={18} aria-hidden="true" /> Apoie a causa
              </Link>
            </li>
            <li className="mobile-divider" aria-hidden="true"></li>
            <li>
              <Link to="/login" className="nav-link" onClick={toggleMenu}>
                <LogIn size={18} aria-hidden="true" /> Área da equipe
              </Link>
            </li>
          </ul>
        </div>
      )}
    </nav>
  );
};

export default PublicNavbar;
