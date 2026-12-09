import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Users, BookOpen, LogIn } from 'lucide-react';
import './PublicNavbar.css';

// Menu público do Figma (dez/2026): logo à esquerda, "Apoie a Causa"
// sublinhado e um ícone de menu que vira X e abre um painel logo abaixo, em
// todas as larguras (desenho da Maryana).
const NAV_LINKS = [
  { name: 'Projeto', path: '/', icon: <img src="/home/icone-farol.png" alt="" width="20" height="20" /> },
  { name: 'Monitoramento', path: '/monitoramento', icon: <Activity size={20} /> },
  { name: 'Entenda os dados', path: '/entenda', icon: <BookOpen size={20} /> },
  { name: 'Equipe', path: '/equipe', icon: <Users size={20} /> },
  // Apoiadores e Evolução fora do ar por ora (ver comentário em App.jsx).
];

// Ícone de menu: três traços que se transformam em X (animação no CSS).
const IconeMenu = () => (
  <span className="nav-toggle-bars" aria-hidden="true">
    <span /><span /><span />
  </span>
);

const PublicNavbar = () => {
  const [open, setOpen] = useState(false);
  // O painel continua montado durante a animação de saída.
  const [mounted, setMounted] = useState(false);
  // Só anima o fechamento do ícone depois do primeiro clique (não no carregamento).
  const [interagiu, setInteragiu] = useState(false);
  const [scrolled, setScrolled] = useState(() => window.scrollY > 24);
  const location = useLocation();
  const panelRef = useRef(null);
  const toggleRef = useRef(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Esc e clique fora fecham o painel.
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        toggleRef.current?.focus();
      }
    };
    const onClick = (e) => {
      if (!panelRef.current?.contains(e.target) && !toggleRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClick);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClick);
    };
  }, [open]);

  // Abre na hora; ao fechar, espera a animação de saída para desmontar.
  useEffect(() => {
    if (open) return undefined;
    const t = setTimeout(() => setMounted(false), 260);
    return () => clearTimeout(t);
  }, [open]);

  const isActive = (path) => location.pathname === path;
  // Fecha o painel ao navegar por ele.
  const close = useCallback(() => setOpen(false), []);

  return (
    <nav className={`public-navbar ${scrolled ? 'is-scrolled' : ''}`} aria-label="Principal">
      <div className="navbar-container">
        <Link to="/" onClick={close} className="navbar-brand" aria-label="Projeto Sentinela — início">
          <img src="/home/logo-contraste.png" alt="" className="navbar-logo" width="134" height="100" />
        </Link>

        <div className="nav-actions">
          <Link
            to="/apoie"
            className={`nav-btn-apoie ${isActive('/apoie') ? 'is-active' : ''}`}
            aria-current={isActive('/apoie') ? 'page' : undefined}
            onClick={close}
          >
            <span className="apoie-texto">Apoie a Causa</span>
            <span className="apoie-traco" aria-hidden="true" />
          </Link>
          <button
            ref={toggleRef}
            type="button"
            className={`nav-toggle ${open ? 'is-open' : ''} ${interagiu ? 'interagiu' : ''}`}
            onClick={() => { setMounted(true); setInteragiu(true); setOpen(o => !o); }}
            aria-label={open ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={open}
            aria-controls="public-menu"
          >
            <IconeMenu />
          </button>
        </div>
      </div>

      {(open || mounted) && (
        <div id="public-menu" className={`nav-panel ${open ? 'is-open' : 'is-closing'}`} ref={panelRef}>
          <ul className="nav-panel-links">
            {NAV_LINKS.map((link, i) => (
              <li key={link.path} style={{ '--i': i }}>
                <Link
                  to={link.path}
                  className={`nav-panel-link ${isActive(link.path) ? 'active' : ''}`}
                  aria-current={isActive(link.path) ? 'page' : undefined}
                  onClick={close}
                >
                  <span className="nav-panel-icon" aria-hidden="true">{link.icon}</span>
                  {link.name}
                </Link>
              </li>
            ))}
          </ul>
          <hr className="nav-panel-divider" />
          <Link to="/login" className="nav-panel-restrito" onClick={close}>
            <LogIn size={18} aria-hidden="true" /> Área da equipe
          </Link>
        </div>
      )}
    </nav>
  );
};

export default PublicNavbar;
