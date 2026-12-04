import React from 'react';
import './Footer.css';

// Rodapé do Figma (dez/2026): faixa de apoio e contato em cima; descrição,
// escudo e direitos embaixo.
const CONTATOS = [
  { label: 'E-mail: contato@projetosentinela.com.br', href: 'mailto:contato@projetosentinela.com.br', icon: 'email', w: 47 },
  { label: 'Instagram: @proj.sentinela', href: 'https://instagram.com/proj.sentinela', icon: 'instagram', w: 44, external: true },
  { label: 'GitHub do Projeto Sentinela', href: 'https://github.com/arthjhon/projeto-sentinela', icon: 'github', w: 44, external: true },
];

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="footer-top">
        <div className="footer-top-inner">
          {/* Faixa de apoio do Programa Centelha: arte fixa, sem recolorir nem recortar. */}
          <div className="footer-apoio">
            <h2 className="footer-heading">Apoio</h2>
            <img
              src="/home/apoio-centelha.jpg"
              alt="Apoio: Programa Centelha 3 Alagoas · FAPEAL, SECTI-AL, SEBRAE-AL, MCTI, FINEP, CNPq, CONFAP e Fundação CERTI"
              width="633"
              height="92"
              loading="lazy"
              className="footer-apoio-img"
            />
            <p className="footer-apoio-texto">Programa Centelha 3 Alagoas</p>
          </div>

          <div className="footer-contato">
            <h2 className="footer-heading">Contato</h2>
            <ul className="footer-contatos">
              {CONTATOS.map(({ label, href, icon, w, external }) => (
                <li key={icon}>
                  <a
                    href={href}
                    aria-label={label}
                    title={label}
                    {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <img src={`/home/contato/${icon}.svg`} alt="" width={w} height="40" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <p className="footer-tagline">
            Monitoramento inteligente da qualidade da água para proteger os ecossistemas da lagoa Mundaú e Manguaba.
          </p>
          {/* Escudo da logo contrastada (mesmo recorte do Figma: só o escudo). */}
          <img src="/sentinela-escudo-contraste.png" alt="Projeto Sentinela" className="footer-escudo" width="52" height="65" />
          <p className="footer-copy">&copy; {year} Projeto Sentinela. Todos os direitos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
