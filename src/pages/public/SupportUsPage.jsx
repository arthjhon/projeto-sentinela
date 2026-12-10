import React, { useState, useEffect } from 'react';
import { Heart, Mail, Instagram, TrendingUp, Cpu, Cloud, Wrench, Wifi, Building2, ArrowRight, Handshake, FlaskConical, Users, Megaphone } from 'lucide-react';
import { CONTACT_EMAIL, INSTAGRAM } from '../../config/contact';
import { getSetting, FUNDING_GOAL_KEY } from '../../services/settings';
import { useDiasMonitorados } from '../../hooks/useDiasMonitorados';
import { usePageMeta } from '../../hooks/usePageMeta';
import './SupportUsPage.css';
import { Skeleton } from '../../components/Skeleton';

const IMPACT_STATS = [
  { value: 'P&D',  label: 'Fase Atual' },
  { value: '1',    label: 'Boia Protótipo' },
  { value: '5',    label: 'Parâmetros Planejados' },
];

// Sem canal oficial de doação (conta da empresa), a barra de meta não aparece,
// mesmo com meta configurada no painel: "R$ 0 de R$ 80.000" ao lado do aviso
// "ainda não recebemos doações" se contradiz. Ligar junto com o canal.
const DOACOES_ABERTAS = false;

const brl = (n) => n.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 });

const FUNDING_ITEMS = [
  {
    icon: <Cpu size={22} />,
    color: 'var(--warning)',
    title: 'Equipamentos e sensores',
    desc: 'ESP32, sensores de pH, turbidez, temperatura, oxigênio dissolvido e componentes eletrônicos.',
  },
  {
    icon: <Wifi size={22} />,
    color: 'var(--primary)',
    title: 'Conexão das boias',
    desc: 'Chips 4G/LTE (SIM7600) e planos de dados para transmissão contínua das boias em campo.',
  },
  {
    icon: <Cloud size={22} />,
    color: '#818cf8',
    title: 'Servidores e dados na nuvem',
    desc: 'Hospedagem, banco de dados em nuvem (Supabase / InfluxDB) e broker MQTT.',
  },
  {
    icon: <Wrench size={22} />,
    color: 'var(--success)',
    title: 'Manutenção em campo',
    desc: 'Baterias, case IP67, deslocamentos para instalação e substituição de componentes nas lagoas.',
  },
];

const SupportUsPage = () => {
  usePageMeta(
    'Apoie — Projeto Sentinela',
    'Como empresas, laboratórios, comunidades e órgãos públicos podem apoiar o monitoramento das lagoas Mundaú e Manguaba.',
  );
  // 5.3 — dias monitorados (sempre dado real do Influx)
  const { dias, carregando: carregandoDias } = useDiasMonitorados();

  // 5.4 — meta de financiamento, configurada no painel admin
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

  // dias entra como stat dinâmica junto das fixas
  const stats = [
    ...IMPACT_STATS,
    {
      value: carregandoDias
        ? <Skeleton className="skeleton-inline" w="2.4ch" h="0.9em" />
        : dias == null ? '—' : dias.toLocaleString('pt-BR'),
      label: 'Dias Monitorados',
    },
  ];

  return (
    <div className="support-page">

      {/* ── Hero ─────────────────────────────── */}
      <div className="support-hero page-hero text-center animate-fade-in">
        <div className="support-heart-wrap">
          <Heart size={36} fill="rgba(245,198,16,0.25)" color="var(--yellow)" />
        </div>
        <h1 className="gradient-text page-title">Apoie a <span className="page-hl">Proteção</span> das Lagoas</h1>
        <p className="support-subtitle">
          O Projeto Sentinela é feito por estudantes da UMJ, com apoio do Programa Centelha 3 Alagoas.
          Parcerias com empresas, instituições e comunidades do estuário ajudam a levar mais sensores e mais presença às lagoas Mundaú e Manguaba.
        </p>

        <div className="impact-stats">
          {stats.map((s, i) => (
            <div key={i} className="impact-stat glass">
              <span className="impact-value">{s.value}</span>
              <span className="impact-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* 5.4 — barra de meta: com doações abertas e meta > 0 definida no painel */}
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

      {/* ── O que financia ───────────────────── */}
      <div className="funding-section animate-fade-in">
        <h2 className="section-subtitle text-center">O que seu apoio viabiliza</h2>
        <div className="funding-grid">
          {FUNDING_ITEMS.map((item, i) => (
            <div key={i} className="funding-card glass">
              {/* color-mix: "var(--warning)18" não é cor válida, e só o ícone com
                  cor fixa (#818cf8) ganhava fundo */}
              <div className="funding-icon" style={{ color: item.color, background: `color-mix(in srgb, ${item.color} 10%, transparent)` }}>
                {item.icon}
              </div>
              <div>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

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

          <p className="support-note">
            O projeto ainda não recebe doações em dinheiro. Quando houver um canal oficial, ele será publicado aqui.
          </p>
        </div>

        {/* Parceria */}
        <div className="support-panel glass">
          <div className="panel-badge corp-badge">Patrocínio</div>
          <Building2 size={32} color="var(--warning)" style={{ marginBottom: '1rem' }} />
          <h2>Parceria com empresas</h2>
          <p className="panel-desc">
            Empresas parceiras têm visibilidade na plataforma, nos materiais acadêmicos e nos relatórios técnicos publicados pela UMJ.
          </p>

          <ul className="benefits-list">
            <li>
              <div className="benefit-icon" style={{ color: 'var(--success)', background: 'rgba(16,185,129,0.1)' }}>
                <TrendingUp size={18} />
              </div>
              <div>
                <strong>Logo no site do projeto</strong>
                <p>Visibilidade permanente na plataforma pública do projeto.</p>
              </div>
            </li>
            <li>
              <div className="benefit-icon" style={{ color: 'var(--warning)', background: 'rgba(245,158,11,0.1)' }}>
                <Cpu size={18} />
              </div>
              <div>
                <strong>Doação de equipamentos</strong>
                <p>Empresas de IoT, energia solar ou eletrônica podem apoiar fornecendo componentes.</p>
              </div>
            </li>
          </ul>

          {CONTACT_EMAIL ? (
            <a href={`mailto:${CONTACT_EMAIL}`} className="contact-cta">
              <Mail size={16} aria-hidden="true" />
              {CONTACT_EMAIL}
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          ) : (
            <a href={INSTAGRAM.url} className="contact-cta" target="_blank" rel="noopener noreferrer">
              <Instagram size={16} aria-hidden="true" />
              Fale com a gente no Instagram
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          )}
        </div>

      </div>
    </div>
  );
};

export default SupportUsPage;
