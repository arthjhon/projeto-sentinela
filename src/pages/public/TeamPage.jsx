import React, { useEffect } from 'react';
import { Linkedin, Github, Instagram, Mail, Network, Palette, Cpu, CircuitBoard, FileText } from 'lucide-react';
import './TeamPage.css';

// Redes de cada membro. Chave ausente/vazia = botão não aparece (nada de
// link morto). linkedin/github/instagram: URL completa; email: só o endereço.
const SOCIAL_LINKS = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin, href: v => v },
  { key: 'github',   label: 'GitHub',   Icon: Github,   href: v => v },
  { key: 'instagram', label: 'Instagram', Icon: Instagram, href: v => v },
  { key: 'email',    label: 'E-mail',   Icon: Mail,     href: v => `mailto:${v}` },
];

const TeamPage = () => {
  useEffect(() => {
    const previous = document.title;
    document.title = 'Equipe — Projeto Sentinela';
    return () => { document.title = previous; };
  }, []);

  const teamMembers = [
    {
      name: 'Arthur Jhonathas',
      role: 'Coordenação, Infraestrutura & IoT',
      bio: 'Coordena o projeto e responde pela infraestrutura: hospedagem e manutenção da plataforma web, do banco de dados no servidor próprio da UMJ e da comunicação MQTT das boias de monitoramento.',
      image: '/team/arthur-jhonathas.jpg',
      width: 480, height: 454,
      tag: 'Coordenação',
      Icon: Network,
      socials: { linkedin: 'https://www.linkedin.com/in/arthurjhonathas', github: 'https://github.com/arthjhon', instagram: 'https://www.instagram.com/arthjhon_/', email: '' }
    },
    {
      name: 'Maryana Silva',
      role: 'Front-end, QA & Identidade Visual',
      bio: 'Responsável pelo desenvolvimento das interfaces do site e do painel de monitoramento, pelos testes de qualidade (QA) e pela identidade visual do Projeto Sentinela.',
      image: '/team/maryana-silva.jpg',
      width: 480, height: 480,
      tag: 'Front-end',
      Icon: Palette,
      socials: { linkedin: 'https://www.linkedin.com/in/maryanaraphaely6870/', github: 'https://github.com/mraphaely', instagram: 'https://www.instagram.com/mraphaely_/', email: '' }
    },
    {
      name: 'Maycon Vinicius',
      role: 'Desenvolvedor de Firmware',
      bio: 'Responsável pela programação do microcontrolador ESP32 embarcado nas boias, incluindo leitura de sensores, transmissão de dados e atualizações OTA.',
      image: '/team/maycon-fidelis.jpg',
      width: 400, height: 400,
      tag: 'Firmware',
      Icon: Cpu,
      socials: { linkedin: 'https://www.linkedin.com/in/maycon-fidelis-66a757228/', github: 'https://github.com/Maycon-Fidelis', instagram: '', email: '' }
    },
    {
      name: 'Anwar Quirino',
      role: 'Desenvolvedor de Firmware',
      bio: 'Atua no desenvolvimento e testes do firmware embarcado no ESP32, garantindo a confiabilidade da coleta e envio dos dados dos sensores.',
      image: '/team/anwar-quirino.jpg',
      width: 480, height: 480,
      tag: 'Firmware',
      Icon: Cpu,
      socials: { linkedin: 'https://www.linkedin.com/in/anwar-quirino/', github: 'https://github.com/anwarquirino', instagram: 'https://www.instagram.com/anwarquirino/', email: '' }
    },
    {
      name: 'Luiz Henrique',
      role: 'Integração de Hardware & Sensores',
      bio: 'Responsável pela montagem e integração dos sensores nas boias, garantindo a correta instalação dos componentes físicos do sistema de monitoramento.',
      image: '/team/luiz-henrique.jpg',
      width: 400, height: 400,
      tag: 'Hardware',
      Icon: CircuitBoard,
      socials: { linkedin: 'https://www.linkedin.com/in/luiz-henrique-carnauba-lima-303270405/', github: 'https://github.com/RicoCarnauba', instagram: 'https://www.instagram.com/_ricomnd/', email: '' }
    },
    {
      name: 'Pedro Henrique',
      role: 'Montagem & Validação de Hardware',
      bio: 'Atua na montagem dos sensores e na validação física dos componentes eletrônicos das boias de monitoramento estuarino.',
      image: '/team/pedro-henrique.jpg',
      width: 400, height: 400,
      tag: 'Hardware',
      Icon: CircuitBoard,
      socials: { linkedin: 'https://www.linkedin.com/in/pedro-oliveira-4656a4237/', github: '', instagram: 'https://www.instagram.com/pedrohcirilo_/', email: '' }
    },
    {
      name: 'Marcos Paulo',
      role: 'Analista de Documentação Técnica',
      bio: 'Responsável pelo registro e organização de toda a documentação técnica do projeto, desde especificações de hardware até fluxos de software e relatórios acadêmicos.',
      image: '/team/marcos-paulo.jpg',
      width: 400, height: 400,
      tag: 'Documentação',
      Icon: FileText,
      socials: { linkedin: 'https://www.linkedin.com/in/marcos-paulo-louren%C3%A7o-da-silva-84a6a22a7/', github: 'https://github.com/Marcos97-ops', instagram: 'https://www.instagram.com/_marcospaulomp_/', email: '' }
    },
  ];

  return (
    <div className="public-page-container">
      <div className="team-header text-center mb-5">
        <h1 className="gradient-text mb-3">Pesquisadores do Projeto</h1>
        <p className="subtitle mx-auto" style={{ maxWidth: '700px' }}>
          Formada por estudantes e pesquisadores da UMJ, nossa equipe combina hardware, software e sustentabilidade para criar soluções de alto impacto.
        </p>
      </div>

      <div className="team-grid mt-5">
        {teamMembers.map((member, index) => (
          <div key={member.name} className="team-card glass animate-fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
            <div className="card-top-accent"></div>
            <div className="member-avatar">
              <img src={member.image} alt={member.name} width={member.width} height={member.height} loading="lazy" decoding="async" />
            </div>
            
            <span className="member-tag">{member.tag}</span>
            <h2 className="member-name">{member.name}</h2>
            <p className="member-role text-primary mb-3">
              <member.Icon size={16} aria-hidden="true" />
              <span>{member.role}</span>
            </p>
            <p className="member-bio text-muted">{member.bio}</p>
            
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

      <div className="umj-banner glass mt-5 text-center animate-fade-in">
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
