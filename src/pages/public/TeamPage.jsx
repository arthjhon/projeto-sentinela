import React from 'react';
import { Linkedin, Github, Mail, Code } from 'lucide-react';
import './TeamPage.css';

// Redes de cada membro. Chave ausente/vazia = botão não aparece (nada de
// link morto). linkedin/github: URL completa; email: só o endereço.
const SOCIAL_LINKS = [
  { key: 'linkedin', label: 'LinkedIn', Icon: Linkedin, href: v => v },
  { key: 'github',   label: 'GitHub',   Icon: Github,   href: v => v },
  { key: 'email',    label: 'E-mail',   Icon: Mail,     href: v => `mailto:${v}` },
];

const TeamPage = () => {
  const teamMembers = [
    {
      name: 'Arthur Jhonathas',
      role: 'Engenheiro de Infraestrutura & IoT',
      bio: 'Responsável pela hospedagem e manutenção da plataforma web, administração do banco de dados em nuvem e pela camada de comunicação MQTT das bóias de monitoramento.',
      image: '/team/arthur-jhonathas.jpg',
      tag: 'Infraestrutura',
      socials: { linkedin: '', github: 'https://github.com/arthjhon', email: '' }
    },
    {
      name: 'Maryana Raphaely',
      role: 'UI/UX, front-end & identidade visual',
      bio: 'Desenha e desenvolve a interface da plataforma, testa o software e define a identidade visual do projeto.',
      image: '/team/maryana-raphaely.jpg',
      tag: 'Design & QA',
      socials: { linkedin: '', github: 'https://github.com/mraphaely', email: '' }
    },
    {
      name: 'Maycon Vinicius',
      role: 'Desenvolvedor de Firmware',
      bio: 'Responsável pela programação do microcontrolador ESP32 embarcado nas bóias, incluindo leitura de sensores, transmissão de dados e atualizações OTA.',
      image: '/team/maycon-fidelis.jpg',
      tag: 'Firmware',
      socials: { linkedin: '', github: '', email: '' }
    },
    {
      name: 'Anwar Quirino',
      role: 'Desenvolvedor de Firmware',
      bio: 'Atua no desenvolvimento e testes do firmware embarcado no ESP32, garantindo a confiabilidade da coleta e envio dos dados dos sensores.',
      image: '/team/anwar-quirino.jpg',
      tag: 'Firmware',
      socials: { linkedin: '', github: '', email: '' }
    },
    {
      name: 'Luiz Henrique',
      role: 'Engenheiro de Hardware',
      bio: 'Responsável pela montagem e integração dos sensores nas bóias, garantindo a correta instalação dos componentes físicos do sistema de monitoramento.',
      image: '/team/luiz-henrique.jpg',
      tag: 'Hardware',
      socials: { linkedin: '', github: '', email: '' }
    },
    {
      name: 'Pedro Henrique',
      role: 'Engenheiro de Hardware',
      bio: 'Atua na montagem dos sensores e na validação física dos componentes eletrônicos das bóias de monitoramento estuarino.',
      image: '/team/pedro-henrique.jpg',
      tag: 'Hardware',
      socials: { linkedin: '', github: '', email: '' }
    },
    {
      name: 'Marcos Paulo',
      role: 'Analista de Documentação Técnica',
      bio: 'Responsável pelo registro e organização de toda a documentação técnica do projeto, desde especificações de hardware até fluxos de software e relatórios acadêmicos.',
      image: '/team/marcos-paulo.jpg',
      tag: 'Documentação',
      socials: { linkedin: '', github: '', email: '' }
    },
  ];

  return (
    <div className="public-page-container">
      <div className="team-header page-hero text-center mb-5">
        <h1 className="gradient-text page-title mb-3">Pesquisadores do <span className="page-hl">Projeto</span></h1>
        <p className="subtitle mx-auto" style={{ maxWidth: '700px' }}>
Formada por estudantes e pesquisadores de Engenharia da Computação e de Engenharia de Software da UMJ, nossa equipe combina hardware, software e sustentabilidade para criar soluções de alto impacto.       </p>
      </div>

      <div className="team-grid mt-5">
        {teamMembers.map((member, index) => (
          <div key={index} className="team-card glass animate-fade-in" style={{ animationDelay: `${index * 0.15}s` }}>
            <div className="card-top-accent"></div>
            <div className="member-avatar">
               <img src={member.image} alt={member.name} />
            </div>
            
            <span className="member-tag">{member.tag}</span>
            <h3 className="member-name">{member.name}</h3>
            <p className="member-role text-primary mb-3">
              <Code size={14} className="mr-1"/> {member.role}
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
           Nascido no Centro Universitário Mário Pontes Jucá (UMJ) e impulsionado pelo Kode.Lab, este projeto une ciência e inovação para gerar impacto social e tecnológico na comunidade ribeirinha local.
        </p>
      </div>
    </div>
  );
};

export default TeamPage;
