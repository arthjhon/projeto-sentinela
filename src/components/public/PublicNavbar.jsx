import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Activity, Users, HeartHandshake, Rocket } from 'lucide-react';
import './PublicNavbar.css';

// Menu público do Figma (dez/2026): logo à esquerda, "Apoie a Causa"
// sublinhado e um ícone de menu que vira X e abre um painel logo abaixo.
const NAV_LINKS = [
  { name: 'Projeto', path: '/', icon: <img src="/home/icone-farol.png" alt="" width="20" height="20" /> },
  { name: 'Analytics', path: '/monitoramento', icon: <Activity size={20} /> },
  { name: 'Equipe', path: '/equipe', icon: <Users size={20} /> },
  { name: 'Apoiadores', path: '/apoiadores', icon: <HeartHandshake size={20} /> },
  { name: 'Evolução', path: '/evolucao', icon: <Rocket size={20} /> },
];

// Ícone de menu: três traços que se transformam em X (animação no CSS).
const IconeMenu = () => (
  <span className="nav-toggle-bars" aria-hidden="true">
    <span /><span /><span />
  </span>
);

const IconeEscudo = () => (
  <svg width="18" height="22" viewBox="0 0 18 22.0034" fill="none" aria-hidden="true">
    <path
      d="M17 12.0004C17 17.0004 13.5 19.5005 9.34 20.9505C9.12216 21.0243 8.88554 21.0207 8.67 20.9405C4.5 19.5005 1 17.0004 1 12.0004V5.00045C1 4.73523 1.10536 4.48088 1.29289 4.29334C1.48043 4.10581 1.73478 4.00045 2 4.00045C4 4.00045 6.5 2.80045 8.24 1.28045C8.45185 1.09945 8.72135 1 9 1C9.27865 1 9.54815 1.09945 9.76 1.28045C11.51 2.81045 14 4.00045 16 4.00045C16.2652 4.00045 16.5196 4.10581 16.7071 4.29334C16.8946 4.48088 17 4.73523 17 5.00045V12.0004Z"
      stroke="#fff"
      strokeOpacity="0.8"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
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
            Apoie a Causa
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
            <IconeEscudo /> Acesso restrito
          </Link>
        </div>
      )}
    </nav>
  );
};

export default PublicNavbar;
