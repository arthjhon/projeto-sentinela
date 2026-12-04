import React, { useLayoutEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { useScrollReveal } from '../../hooks/useScrollReveal';
import PublicNavbar from '../../components/public/PublicNavbar';
import Footer from '../../components/public/Footer';
// Efeito vidro nas barras e botões — remova esta linha para voltar ao original.
import '../../styles/glass.css';
// Visual da Home nas páginas internas — remova esta linha para voltar ao anterior.
import '../../styles/public-pages.css';

const PublicLayout = () => {
  // Scroll trigger: seções e cards entram ao aparecer na tela (refaz a cada página).
  const shellRef = useRef(null);
  const { pathname, hash } = useLocation();
  useScrollReveal(shellRef, pathname);

  // Ao trocar de página, começa do topo (sem isso a nova página abria na
  // altura de rolagem da anterior, perto do rodapé). Link com âncora (#) fica
  // por conta do navegador.
  useLayoutEffect(() => {
    if (hash) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname, hash]);

  return (
    <div className="app-container">
      <div className="bg-gradient-main bg-public"></div>
      <PublicNavbar />

      <div className="public-shell" ref={shellRef}>
        <main className="main-content animate-fade-in" style={{ flex: 1 }}>
          <Outlet />
        </main>

        <Footer />
      </div>
    </div>
  );
};

export default PublicLayout;
