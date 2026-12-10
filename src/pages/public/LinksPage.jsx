import React from 'react';
import { Activity, BookOpen, HeartHandshake, Users, Globe, ChevronRight } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import { CONTACT_EMAIL, INSTAGRAM, GITHUB_URL } from '../../config/contact';
import { SITE_URL } from '../../config/site';
import '../../styles/glass.css';
import './LinksPage.css';

// Página de links (estilo "link na bio") para o Instagram e materiais impressos.
// Fica fora do PublicLayout de propósito: sem menu nem rodapé, só a lista.
// Servida em links.sentinela.eco.br (e em /links no site); por isso os botões
// usam URL absoluta do site principal.
// O cenário é o mesmo da 404 e do hero da Home (farol sobre o índigo).
// Canais externos vêm de src/config/contact.js; e-mail vazio = sem ícone.
const LINKS = [
  { href: `${SITE_URL}/monitoramento`, icon: Activity, title: 'Monitoramento', desc: 'Painel público com as medições da boia', primary: true },
  { href: `${SITE_URL}/entenda`, icon: BookOpen, title: 'Entenda os dados', desc: 'O que temperatura, pH e turbidez dizem sobre a lagoa' },
  { href: `${SITE_URL}/apoie`, icon: HeartHandshake, title: 'Apoie o projeto', desc: 'Como ajudar o Sentinela a crescer' },
  { href: `${SITE_URL}/equipe`, icon: Users, title: 'Equipe', desc: 'Quem faz o Projeto Sentinela' },
  { href: `${SITE_URL}/`, icon: Globe, title: 'Site do projeto', desc: 'sentinela.eco.br' },
];

const SOCIAIS = [
  { href: INSTAGRAM.url, label: `Instagram: ${INSTAGRAM.handle}`, icon: 'instagram', w: 44, external: true },
  { href: GITHUB_URL, label: 'GitHub do Projeto Sentinela', icon: 'github', w: 44, external: true },
  ...(CONTACT_EMAIL ? [{ href: `mailto:${CONTACT_EMAIL}`, label: `E-mail: ${CONTACT_EMAIL}`, icon: 'email', w: 47 }] : []),
];

const LinksPage = () => {
  usePageMeta(
    'Links — Projeto Sentinela',
    'Links do Projeto Sentinela: monitoramento da água das lagoas Mundaú e Manguaba, como entender os dados, como apoiar e quem faz o projeto.',
  );

  return (
    <main className="links-page">
      <div className="links-column">
        <header className="links-header">
          <img src="/home/logo-contraste.png" alt="" className="links-logo" width="134" height="100" />
          <h1 className="links-title">Projeto Sentinela</h1>
          <p className="links-tagline">
            Boia com sensores que acompanha a qualidade da água das lagoas Mundaú e Manguaba, em Alagoas.
          </p>
        </header>

        <ul className="links-list">
          {LINKS.map(({ href, icon, title, desc, primary }) => (
            <li key={href}>
              <a href={href} className={`links-item${primary ? ' links-item-primary' : ''}`}>
                <span className="links-item-icon" aria-hidden="true">{React.createElement(icon, { size: 22 })}</span>
                <span className="links-item-text">
                  <span className="links-item-title">{title}</span>
                  <span className="links-item-desc">{desc}</span>
                </span>
                <ChevronRight className="links-item-chevron" size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>

        <ul className="links-sociais" aria-label="Redes e contato">
          {SOCIAIS.map(({ href, label, icon, w, external }) => (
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

        {/* Faixa de apoio exigida pelo edital FAPEAL 06/2026, item 18.4: arte
            fixa, logos sobre branco, sem recolorir nem recortar (ver Footer). */}
        <footer className="links-apoio">
          <img
            src="/assinatura/apoio-centelha-v1.png"
            alt="Apoio: Programa Centelha 3 Alagoas · FAPEAL, SECTI-AL, SEBRAE-AL, MCTI, FINEP, CNPq, CONFAP e Fundação CERTI"
            width="440"
            height="64"
            loading="lazy"
          />
        </footer>
      </div>
    </main>
  );
};

export default LinksPage;
