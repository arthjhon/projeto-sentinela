import React from 'react';
import { Mail, Instagram, Github } from 'lucide-react';
import { CONTACT_EMAIL, INSTAGRAM, GITHUB_URL } from '../../config/contact';
import './Footer.css';

// Rodapé do protótipo de dez/2026: faixa de apoio e contato em cima; descrição,
// escudo e direitos embaixo. Navegação fica só no menu do topo.
const CONTATOS = [
  ...(CONTACT_EMAIL ? [{ label: `E-mail: ${CONTACT_EMAIL}`, href: `mailto:${CONTACT_EMAIL}`, Icon: Mail }] : []),
  { label: `Instagram: ${INSTAGRAM.handle}`, href: INSTAGRAM.url, Icon: Instagram, external: true },
  { label: 'GitHub do Projeto Sentinela', href: GITHUB_URL, Icon: Github, external: true },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-top">
        {/* Faixa de apoio exigida pelo edital FAPEAL 06/2026, item 18.4. Arte
            fixa (docs/marketing/identidade/componentes/FaixaApoio.md): logos
            sobre branco, sem recolorir nem recortar. Ao trocar uma logo, gerar
            arquivo novo (-v2) em vez de sobrescrever. */}
        <div className="footer-group footer-group-apoio">
          <h2 className="footer-heading">Apoio</h2>
          <img
            src="/assinatura/apoio-centelha-v1.png"
            alt="Apoio: Programa Centelha 3 Alagoas · FAPEAL, SECTI-AL e SEBRAE-AL, com MCTI, FINEP, CNPq, CONFAP e Fundação CERTI"
            width="440"
            height="64"
            loading="lazy"
            className="footer-apoio"
          />
          <p className="footer-apoio-texto">Programa Centelha 3 Alagoas</p>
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
