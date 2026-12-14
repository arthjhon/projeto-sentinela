import React from 'react';
import { Linkedin, Github, Instagram, Mail, Network, Palette, Cpu, CircuitBoard, FileText } from 'lucide-react';
import { usePageMeta } from '../../hooks/usePageMeta';
import './TeamPage.css';
import Sururu from '../../components/public/Sururu';

// Redes de cada membro. Chave ausente/vazia = botão não aparece (nada de
// link morto). linkedin/github/instagram: URL completa; email: só o endereço.
const SOCIAL_LINKS = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin, href: v => v },
  { key: 'github',   label: 'GitHub',   Icon: Github,   href: v => v },
  { key: 'instagram', label: 'Instagram', Icon: Instagram, href: v => v },
  { key: 'email',    label: 'E-mail',   Icon: Mail,     href: v => `mailto:${v}` },
];

const TeamPage = () => {
  usePageMeta(
    'Equipe — Projeto Sentinela',
    'Quem faz o Sentinela: estudantes da UMJ que unem eletrônica, software e design para monitorar a água das lagoas Mundaú e Manguaba.',
  );

  const teamMembers = [
    {
      name: 'Arthur Jhonathas',
      role: 'Coordenação, Infraestrutura & IoT',
      bio: 'Coordena o projeto e cuida da plataforma web, do banco de dados e da comunicação MQTT das boias.',
      image: '/team/arthur-jhonathas.jpg',
      width: 480, height: 454,
      tag: 'LIDERANÇA',
      Icon: Network,
      socials: { linkedin: 'https://www.linkedin.com/in/arthurjhonathas', github: 'https://github.com/arthjhon', instagram: 'https://www.instagram.com/arthjhon_/', email: '' }
    },
    {
      name: 'Maryana Raphaely',
      role: 'UI/UX, front-end e identidade visual',
      bio: 'Desenha e desenvolve a interface da plataforma, testa o software e define a identidade visual do projeto.',
      image: '/team/maryana-raphaely.jpg',
      width: 400, height: 400,
      tag: 'DESIGN\u2009/\u2009QA', // espaços finos em volta da barra
      Icon: Palette,
      socials: { linkedin: 'https://www.linkedin.com/in/maryanaraphaely6870/', github: 'https://github.com/mraphaely', instagram: 'https://www.instagram.com/mraphaely_/', email: '' }
    },
    {
      name: 'Maycon Vinicius',
      role: 'Desenvolvedor de Firmware',
      bio: 'Programa o microcontrolador das boias: leitura dos sensores e envio dos dados.',
      image: '/team/maycon-fidelis.jpg',
      width: 400, height: 400,
      tag: 'Firmware',
      Icon: Cpu,
      socials: { linkedin: 'https://www.linkedin.com/in/maycon-fidelis-66a757228/', github: 'https://github.com/Maycon-Fidelis', instagram: '', email: '' }
    },
    {
      name: 'Anwar Quirino',
      role: 'Desenvolvedor de Firmware',
      bio: 'Depura e valida o firmware, incluindo testes em campo.',
      image: '/team/anwar-quirino.jpg',
      width: 480, height: 480,
      tag: 'Firmware',
      Icon: Cpu,
      socials: { linkedin: 'https://www.linkedin.com/in/anwar-quirino/', github: 'https://github.com/anwarquirino', instagram: 'https://www.instagram.com/anwarquirino/', email: '' }
    },
    {
      name: 'Luiz Henrique',
      role: 'Eletrônica & Sensores',
      bio: 'Projeta os circuitos e integra e calibra os sensores de qualidade da água.',
      image: '/team/luiz-henrique.jpg',
      width: 400, height: 400,
      tag: 'Hardware',
      Icon: CircuitBoard,
      socials: { linkedin: 'https://www.linkedin.com/in/luiz-henrique-carnauba-lima-303270405/', github: 'https://github.com/RicoCarnauba', instagram: 'https://www.instagram.com/_ricomnd/', email: '' }
    },
    {
      name: 'Pedro Henrique',
      role: 'Montagem & Validação',
      bio: 'Monta a eletrônica e valida o hardware em bancada antes da instalação.',
      image: '/team/pedro-henrique.jpg',
      width: 400, height: 400,
      tag: 'Hardware',
      Icon: CircuitBoard,
      socials: { linkedin: 'https://www.linkedin.com/in/pedro-oliveira-4656a4237/', github: '', instagram: 'https://www.instagram.com/pedrohcirilo_/', email: '' }
    },
    {
      name: 'Marcos Paulo',
      role: 'Documentação Técnica',
      bio: 'Produz e organiza a documentação e os relatórios do projeto.',
      image: '/team/marcos-paulo.jpg',
      width: 400, height: 400,
      tag: 'Documentação',
      Icon: FileText,
      socials: { linkedin: 'https://www.linkedin.com/in/marcos-paulo-louren%C3%A7o-da-silva-84a6a22a7/', github: 'https://github.com/Marcos97-ops', instagram: 'https://www.instagram.com/_marcospaulomp_/', email: '' }
    },
  ];

  return (
    <div className="public-page-container">
      <div className="team-header page-hero text-center mb-5">
        <h1 className="gradient-text page-title mb-3"><Sururu />Quem faz o <span className="page-hl">Sentinela</span></h1>
        <p className="subtitle mx-auto" style={{ maxWidth: '700px' }}>
          Estudantes da UMJ que unem eletrônica, software e design para monitorar a água das lagoas Mundaú e Manguaba.
        </p>
      </div>

      <div className="team-grid mt-5">
        {teamMembers.map((member) => (
          <div key={member.name} className="team-card glass">
            <div className="member-avatar">
              <img src={member.image} alt={member.name} width={member.width} height={member.height} loading="lazy" decoding="async" />
            </div>
            
            <span className="member-tag">{member.tag}</span>
            <h2 className="member-name">{member.name}</h2>
            <p className="member-role mb-3">
              <member.Icon size={16} aria-hidden="true" />
              <span>{member.role}</span>
            </p>
            <p className="member-bio">{member.bio}</p>
            
            <div className="member-socials">
              {SOCIAL_LINKS.filter(s => member.socials?.[s.key]).map(s => {
                const Icon = s.Icon;
                return (
                  <a
                    key={s.key}
                    href={s.href(member.socials[s.key])}
                    className="social-btn"
                    aria-label={`${s.label} de ${member.name}`}
                    title={s.label}
                    {...(s.key !== 'email' ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                  >
                    <Icon size={18} />
                  </a>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <div className="umj-banner glass mt-5 text-center">
        <div className="umj-banner-logos">
          <img src="/UMJ.svg" alt="Logo UMJ" className="umj-banner-logo" />
          <span className="umj-banner-divider" aria-hidden="true" />
          <img src="/kodelab-white.png" alt="Logo Kode.Lab UMJ" className="umj-banner-logo kodelab-banner-logo" />
        </div>
        <h2>Um projeto nascido na Academia</h2>
        <p className="text-muted mt-2">
          Nascido no Centro Universitário Mário Pontes Jucá (UMJ) e impulsionado pelo Kode.Lab, este projeto une ciência e inovação para gerar impacto social e tecnológico nas comunidades do Complexo Estuarino-Lagunar Mundaú-Manguaba (CELMM).
        </p>
      </div>
    </div>
  );
};

export default TeamPage;
