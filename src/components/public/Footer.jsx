import React from 'react';
import { Mail, Instagram, Github } from 'lucide-react';
import './Footer.css';

// Rodapé do protótipo de dez/2026: instituições e contato em cima; descrição,
// escudo e direitos embaixo. Navegação fica só no menu do topo.
const CONTATOS = [
  { label: 'E-mail: contato@projetosentinela.com.br', href: 'mailto:contato@projetosentinela.com.br', Icon: Mail },
  { label: 'Instagram: @proj.sentinela', href: 'https://instagram.com/proj.sentinela', Icon: Instagram, external: true },
  { label: 'GitHub do Projeto Sentinela', href: 'https://github.com/arthjhon/projeto-sentinela', Icon: Github, external: true },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-group">
          <h2 className="footer-heading">Instituição</h2>
          <div className="footer-logos">
            <span className="footer-logo-kodelab">
              <img src="/kodelab-white.png" alt="" width="40" height="40" />
              <img src="/kodelab-text-white.png" alt="Kode.Lab" className="footer-logo-kodelab-text" />
            </span>
            <img src="/UMJ.svg" alt="UMJ — Centro Universitário Mário Pontes Jucá" className="footer-logo-umj" />
          </div>
        </div>

        <div className="footer-group footer-group-contato">
          <h2 className="footer-heading">Contato</h2>
          <ul className="footer-contatos">
            {CONTATOS.map(({ label, href, external, ...c }) => {
              const Icon = c.Icon;
              return (
                <li key={href}>
                  <a
                    href={href}
                    aria-label={label}
                    title={label}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <Icon size={26} strokeWidth={1.75} aria-hidden="true" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <p className="footer-tagline">
            Monitoramento inteligente da qualidade da água para proteger os ecossistemas da lagoa Mundaú e Manguaba.
          </p>
          <img src="/sentinela-escudo.svg" alt="Projeto Sentinela" className="footer-escudo" />
          <p className="footer-copy">&copy; {year} Projeto Sentinela. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
