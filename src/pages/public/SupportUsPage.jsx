import React, { useState, useEffect } from 'react';
import {
  Mail, Instagram, Cpu, Cloud, Wrench, Wifi, Building2, ArrowRight, Handshake, FlaskConical, Users, Megaphone,
  MapPin, Anchor, Sun, MessageCircle, FileText, CheckCircle2, Share2, BookOpen, Activity, Github,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { CONTACT_EMAIL, INSTAGRAM, GITHUB_URL } from '../../config/contact';
import { getSetting, FUNDING_GOAL_KEY } from '../../services/settings';
import { useDiasMonitorados } from '../../hooks/useDiasMonitorados';
import { usePageMeta } from '../../hooks/usePageMeta';
import './SupportUsPage.css';
import { Skeleton } from '../../components/Skeleton';
import Sururu from '../../components/public/Sururu';

// Página Apoie (revisão dez/2026). Regras de comunicação do projeto: estágio
// real (protótipo em bancada, sem instalação em campo), nada de falar pelos
// parceiros, nada de prometer contrapartida que ainda não existe.

const IMPACT_STATS = [
  { value: 'P&D', label: 'Fase atual' },
  { value: '1', label: 'Boia protótipo' },
  { value: '3 + 2', label: 'Parâmetros medidos + a caminho' },
];

// Sem canal oficial de doação (conta da empresa), a barra de meta não aparece,
// mesmo com meta configurada no painel: "R$ 0 de R$ 80.000" ao lado do aviso
// "ainda não recebemos doações" se contradiz. Ligar junto com o canal.
const DOACOES_ABERTAS = false;

const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

// Do que o projeto precisa agora, em ordem de importância. O primeiro é o
// gargalo real: sem análises de referência não há calibração rastreável.
const NECESSIDADES = [
  {
    icon: <FlaskConical size={22} />,
    color: 'var(--primary)',
    title: 'Laboratório parceiro',
    desc: 'Análises de referência de pH, turbidez e oxigênio dissolvido para calibrar os sensores e validar as leituras da boia.',
    prioridade: true,
  },
  {
    icon: <MapPin size={22} />,
    color: 'var(--success)',
    title: 'Ponto de instalação na Mundaú',
    desc: 'Píer, marina, cooperativa ou propriedade às margens da lagoa, com acesso e segurança para instalar e visitar a boia.',
  },
  {
    icon: <Anchor size={22} />,
    color: '#38bdf8',
    title: 'Apoio em campo',
    desc: 'Barco e acompanhamento de quem conhece a lagoa nos dias de instalação, coleta e manutenção.',
  },
  {
    icon: <Sun size={22} />,
    color: 'var(--warning)',
    title: 'Componentes',
    desc: 'Sensores próprios para ficar dentro d’água, energia solar e baterias para as próximas boias.',
  },
];

const FUNDING_ITEMS = [
  {
    icon: <Cpu size={22} />,
    color: 'var(--warning)',
    title: 'Equipamentos e sensores',
    desc: 'Placas eletrônicas e sensores de temperatura, pH e turbidez, e os próximos: oxigênio dissolvido e salinidade.',
  },
  {
    icon: <Wifi size={22} />,
    color: 'var(--primary)',
    title: 'Conexão das boias',
    desc: 'Modem 4G e plano de dados para a boia enviar as leituras de dentro da lagoa.',
  },
  {
    icon: <Cloud size={22} />,
    color: '#818cf8',
    title: 'Servidor e dados',
    desc: 'Servidor e armazenamento do histórico das leituras, que ficam públicas no site.',
  },
  {
    icon: <Wrench size={22} />,
    color: 'var(--success)',
    title: 'Manutenção em campo',
    desc: 'Baterias, caixa estanque e flutuador, deslocamentos para instalar e trocar componentes nas lagoas.',
  },
];

const PASSOS = [
  { icon: <MessageCircle size={20} />, title: 'Conversa', desc: 'Você conta como quer apoiar; a gente explica o estágio do projeto e o que faz sentido agora.' },
  { icon: <FileText size={20} />, title: 'Proposta por escrito', desc: 'O que cada lado oferece e o que espera, inclusive como o apoio será citado.' },
  { icon: <CheckCircle2 size={20} />, title: 'Acordo registrado', desc: 'Só depois disso o apoio aparece nos canais do projeto.' },
];

/** Compartilhar a página: menu nativo do celular, ou copia o link. */
function BotaoCompartilhar() {
  const [copiado, setCopiado] = useState(false);
  async function compartilhar() {
    const url = window.location.href;
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Apoie o Projeto Sentinela', url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 2500);
    } catch {
      // compartilhamento cancelado ou sem permissão: nada a fazer
    }
  }
  return (
    <button type="button" className="contact-cta contact-cta-secundario" onClick={compartilhar}>
      <Share2 size={16} aria-hidden="true" />
      {copiado ? 'Link copiado' : 'Compartilhar esta página'}
    </button>
  );
}

const SupportUsPage = () => {
  usePageMeta(
    'Apoie — Projeto Sentinela',
    'Como laboratórios, empresas, comunidades e órgãos públicos podem apoiar o monitoramento das lagoas Mundaú e Manguaba.',
  );

  // dias desde a primeira leitura gravada (testes em bancada; a boia ainda não foi instalada na lagoa)
  const { dias, carregando: carregandoDias } = useDiasMonitorados();

  // meta de financiamento, configurada no painel admin
  const [funding, setFunding] = useState(null);
  useEffect(() => {
    if (!DOACOES_ABERTAS) return undefined;
    let ativo = true;
    (async () => {
      try {
        const v = await getSetting(FUNDING_GOAL_KEY, null);
        if (ativo) setFunding(v);
      } catch {
        // meta é opcional: se falhar, a página segue sem a barra
        if (ativo) setFunding(null);
      }
    })();
    return () => { ativo = false; };
  }, []);

  const metaPct = funding?.meta > 0
    ? Math.min(100, Math.round((funding.arrecadado / funding.meta) * 100))
    : 0;

  const stats = [
    ...IMPACT_STATS,
    {
      value: carregandoDias
        ? <Skeleton className="skeleton-inline" w="2.4ch" h="0.9em" />
        : dias == null ? '—' : dias.toLocaleString('pt-BR'),
      label: 'Dias de testes em bancada',
    },
  ];

  return (
    <div className="support-page">

      {/* ── Hero ─────────────────────────────── */}
      <div className="support-hero page-hero text-center animate-fade-in">
        <h1 className="gradient-text page-title"><Sururu />Apoie a <span className="page-hl">Proteção</span> das Lagoas</h1>
        <p className="support-subtitle">
          O Projeto Sentinela é feito por estudantes da UMJ, com apoio do Programa Centelha 3 Alagoas.
          Hoje temos uma boia protótipo em testes. Parcerias com laboratórios, empresas, comunidades e órgãos públicos
          ajudam a levá-la para a lagoa e a colocar mais sensores na Mundaú e na Manguaba.
        </p>

        <div className="impact-stats">
          {stats.map((s, i) => (
            <div key={i} className="impact-stat glass">
              <span className="impact-value">{s.value}</span>
              <span className="impact-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* barra de meta: com doações abertas e meta > 0 definida no painel */}
        {DOACOES_ABERTAS && funding?.meta > 0 && (
          <div className="funding-goal glass">
            <div className="funding-goal-head">
              <span className="funding-goal-raised">{brl(funding.arrecadado)}</span>
              <span className="funding-goal-target">de {brl(funding.meta)}</span>
            </div>
            <div className="funding-goal-bar">
              <div className="funding-goal-fill" style={{ width: `${metaPct}%` }} />
            </div>
            <span className="funding-goal-pct">{metaPct}% da meta alcançada</span>
          </div>
        )}
      </div>

      {/* ── Do que precisamos agora ──────────── */}
      <section className="funding-section" aria-labelledby="apoie-precisamos">
        <h2 id="apoie-precisamos" className="section-subtitle text-center">Do que precisamos agora</h2>
        <div className="funding-grid">
          {NECESSIDADES.map((item) => (
            <div key={item.title} className={`funding-card glass${item.prioridade ? ' is-prioridade' : ''}`}>
              <div className="funding-icon" style={{ color: item.color, background: `color-mix(in srgb, ${item.color} 10%, transparent)` }}>
                {item.icon}
              </div>
              <div>
                <h3 className="funding-card-titulo">
                  {item.title}
                  {item.prioridade && <span className="apoie-prioridade">prioridade</span>}
                </h3>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── O que financia ───────────────────── */}
      <section className="funding-section" aria-labelledby="apoie-viabiliza">
        <h2 id="apoie-viabiliza" className="section-subtitle text-center">O que seu apoio viabiliza</h2>
        <div className="funding-grid">
          {FUNDING_ITEMS.map((item) => (
            <div key={item.title} className="funding-card glass">
              {/* color-mix: "var(--warning)18" não é cor válida, e só o ícone com
                  cor fixa (#818cf8) ganhava fundo */}
              <div className="funding-icon" style={{ color: item.color, background: `color-mix(in srgb, ${item.color} 10%, transparent)` }}>
                {item.icon}
              </div>
              <div>
                <h3 className="funding-card-titulo">{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Formas de apoiar ─────────────────── */}
      <div className="support-ways">

        {/* Colaboração (sem doação em dinheiro até existir conta oficial do projeto) */}
        <div className="support-panel glass">
          <div className="panel-badge collab-badge">Colaboração</div>
          <Handshake size={32} color="var(--primary)" style={{ marginBottom: '1rem' }} />
          <h2>Colabore com o projeto</h2>
          <p className="panel-desc">
            Quem conhece as lagoas, faz análises de água ou trabalha com dados ambientais pode ajudar a boia a medir melhor.
          </p>

          <ul className="benefits-list">
            <li>
              <div className="benefit-icon" style={{ color: 'var(--primary)', background: 'rgba(0,240,255,0.1)' }}>
                <FlaskConical size={18} />
              </div>
              <div>
                <strong>Laboratórios e universidades</strong>
                <p>Análises de referência para calibrar os sensores e validar as leituras da boia.</p>
              </div>
            </li>
            <li>
              <div className="benefit-icon" style={{ color: 'var(--success)', background: 'rgba(16,185,129,0.1)' }}>
                <Users size={18} />
              </div>
              <div>
                <strong>Comunidades e órgãos públicos</strong>
                <p>Conhecimento do território, pontos de instalação e uso dos dados no dia a dia do estuário.</p>
              </div>
            </li>
            <li>
              <div className="benefit-icon" style={{ color: 'var(--warning)', background: 'rgba(245,158,11,0.1)' }}>
                <Megaphone size={18} />
              </div>
              <div>
                <strong>Divulgação</strong>
                <p>Seguir e compartilhar o projeto faz os dados chegarem a mais gente.</p>
              </div>
            </li>
          </ul>

          <a href="#contato" className="apoie-ir-contato">Fale com a gente <ArrowRight size={15} aria-hidden="true" /></a>
        </div>

        {/* Empresas: apoio em equipamentos, serviços e conhecimento */}
        <div className="support-panel glass">
          <div className="panel-badge corp-badge">Empresas</div>
          <Building2 size={32} color="var(--warning)" style={{ marginBottom: '1rem' }} />
          <h2>Apoio de empresas</h2>
          <p className="panel-desc">
            Empresas podem apoiar com equipamentos, serviços ou conhecimento técnico. Como o apoio é citado nos canais
            do projeto é combinado caso a caso, por escrito.
          </p>

          <ul className="benefits-list">
            <li>
              <div className="benefit-icon" style={{ color: 'var(--warning)', background: 'rgba(245,158,11,0.1)' }}>
                <Cpu size={18} />
              </div>
              <div>
                <strong>Equipamentos e componentes</strong>
                <p>Sensores, eletrônica, energia solar e baterias para as próximas boias.</p>
              </div>
            </li>
            <li>
              <div className="benefit-icon" style={{ color: 'var(--success)', background: 'rgba(16,185,129,0.1)' }}>
                <Wrench size={18} />
              </div>
              <div>
                <strong>Serviços</strong>
                <p>Conectividade, fabricação de peças, transporte e apoio logístico nas lagoas.</p>
              </div>
            </li>
          </ul>

          <a href="#contato" className="apoie-ir-contato">Fale com a gente <ArrowRight size={15} aria-hidden="true" /></a>
        </div>
      </div>

      <p className="support-note apoie-nota-doacao">
        O projeto ainda não recebe doações em dinheiro. Quando houver um canal oficial, ele será publicado aqui.
      </p>

      {/* ── Como funciona uma parceria ───────── */}
      <section className="funding-section" aria-labelledby="apoie-como">
        <h2 id="apoie-como" className="section-subtitle text-center">Como funciona uma parceria</h2>
        <ol className="apoie-passos">
          {PASSOS.map((p, i) => (
            <li key={p.title} className="apoie-passo glass">
              <span className="apoie-passo-num" aria-hidden="true">{i + 1}</span>
              <span className="apoie-passo-icone" aria-hidden="true">{p.icon}</span>
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* ── Contato ──────────────────────────── */}
      <section id="contato" className="apoie-contato glass" aria-labelledby="apoie-contato-titulo">
        <h2 id="apoie-contato-titulo">Vamos conversar?</h2>
        <p className="apoie-contato-texto">
          Conte quem você é, como gostaria de apoiar e, se for o caso, de qual lugar das lagoas está falando.
        </p>
        <div className="apoie-contato-botoes">
          {CONTACT_EMAIL && (
            <a href={`mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent('Apoio ao Projeto Sentinela')}`} className="contact-cta">
              <Mail size={16} aria-hidden="true" />
              {CONTACT_EMAIL}
            </a>
          )}
          <a href={INSTAGRAM.url} className="contact-cta" target="_blank" rel="noopener noreferrer">
            <Instagram size={16} aria-hidden="true" />
            Seguir {INSTAGRAM.handle}
          </a>
          <BotaoCompartilhar />
        </div>

        <div className="apoie-transparencia">
          <span>Quer conferir antes?</span>
          <Link to="/monitoramento"><Activity size={14} aria-hidden="true" /> Dados ao vivo</Link>
          <Link to="/entenda"><BookOpen size={14} aria-hidden="true" /> Entenda os dados</Link>
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer"><Github size={14} aria-hidden="true" /> Código no GitHub</a>
        </div>
      </section>

    </div>
  );
};

export default SupportUsPage;
