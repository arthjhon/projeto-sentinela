import React from 'react';
import { CONTACT_EMAIL, INSTAGRAM, GITHUB_URL } from '../../config/contact';
import './Footer.css';

// Rodapé compacto (dez/2026), a partir do Figma: faixa de apoio do Centelha e
// ícones de contato numa linha; embaixo, linha fina com escudo e direitos. Canais em src/config/contact.js (e-mail vazio =
// sem ícone de e-mail).
const CONTATOS = [
  ...(CONTACT_EMAIL ? [{ label: `E-mail: ${CONTACT_EMAIL}`, href: `mailto:${CONTACT_EMAIL}`, icon: 'email', w: 47 }] : []),
  { label: `Instagram: ${INSTAGRAM.handle}`, href: INSTAGRAM.url, icon: 'instagram', w: 44, external: true },
  { label: 'GitHub do Projeto Sentinela', href: GITHUB_URL, icon: 'github', w: 44, external: true },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-main">
        {/* Faixa de apoio exigida pelo edital FAPEAL 06/2026, item 18.4. Arte
            fixa (docs/marketing/identidade/componentes/FaixaApoio.md): logos
            sobre branco, sem recolorir nem recortar. Ao trocar uma logo, gerar
            arquivo novo (-v2) em vez de sobrescrever. */}
        <div className="footer-apoio">
          <h2 className="footer-heading">Apoio</h2>
          <img
            src="/assinatura/apoio-centelha-v1.png"
            alt="Apoio: Programa Centelha 3 Alagoas · FAPEAL, SECTI-AL, SEBRAE-AL, MCTI, FINEP, CNPq, CONFAP e Fundação CERTI"
            width="440"
            height="64"
            loading="lazy"
            className="footer-apoio-img"
          />
        </div>

        <ul className="footer-contatos" aria-label="Contato">
          {CONTATOS.map(({ label, href, icon, w, external }) => (
            <li key={icon}>
              <a
                href={href}
                aria-label={label}
                title={label}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                <img src={`/home/contato/${icon}.svg`} alt="" width={Math.round(w * 0.8)} height="32" />
              </a>
            </li>
          ))}
        </ul>
      </div>

      <div className="footer-bottom">
        <img src="/sentinela-escudo-contraste.png" alt="" className="footer-escudo" width="22" height="28" />
        <p className="footer-copy">&copy; {year} Projeto Sentinela</p>
      </div>
    </footer>
  );
};

export default Footer;
