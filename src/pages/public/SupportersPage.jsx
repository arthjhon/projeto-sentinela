import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Plus, Activity, FlaskConical, Cpu, Wifi, Leaf, Laptop, DollarSign, Building2, GraduationCap } from 'lucide-react';
import { useBuoyRegistry } from '../../hooks/useBuoyRegistry';
import { useDiasMonitorados } from '../../hooks/useDiasMonitorados';
import { useLeiturasDia } from '../../hooks/useLeiturasDia';
import './SupportersPage.css';
import { Skeleton } from '../../components/Skeleton';

const SHOW_KODELAB = true;

const fmt = (n) => (n == null ? '—' : n.toLocaleString('pt-BR'));

const SupportersPage = () => {
  // Números do bloco de impacto vêm dos dados, não de texto fixo: bóias do
  // registro (com deviceId = instalada), leituras gravadas nas últimas 24h e dias
  // desde a primeira leitura (mesmo contador da página Apoie).
  const { buoys, loading: carregandoBoias } = useBuoyRegistry();
  const ativas = buoys.filter(b => b.deviceId).length;
  const planejadas = buoys.length - ativas;
  const { leituras, carregando: carregandoLeituras } = useLeiturasDia();
  const { dias, carregando: carregandoDias } = useDiasMonitorados();

  return (
    <div className="supporters-page">
      <div className="page-hero text-center mb-5">
        <h1 className="gradient-text page-title mb-3">Nossos <span className="page-hl">Apoiadores</span></h1>
        <p className="subtitle mx-auto" style={{ maxWidth: '650px' }}>
          O Projeto Sentinela ganha vida e flutua sobre as águas devido à confiança e colaboração de
          instituições, universidades e mentes inovadoras.
        </p>
      </div>

      <div className="supporters-grid">
        {/* UMJ — apoio primário */}
        <div className="supporter-card glass animate-fade-in">
          <div className="supporter-logo-wrapper">
            <img src="/UMJ.svg" alt="Logotipo do Centro Universitário Mário Pontes Jucá" className="supporter-logo umj-logo" />
          </div>
          <div className="supporter-info">
            <h2>Centro Universitário Mário Pontes Jucá (UMJ)</h2>
            <p>Apoio Acadêmico Primário e base de desenvolvimento da Engenharia da Computação. A UMJ fornece a infraestrutura laboratorial, mentoria técnica e fomento à pesquisa aplicada que tornam o projeto viável.</p>
          </div>
        </div>

        {/* Teranex — parceiro tecnológico */}
        <div className="supporter-card glass animate-fade-in" style={{ animationDelay: '0.15s' }}>
          <div className="supporter-logo-wrapper teranex-logo">
            <img src="/teranex.svg" alt="Logotipo da Teranex" className="supporter-logo" />
          </div>
          <div className="supporter-info">
            <h2>TeraNex Tecnologia</h2>
            <p>Parceira tecnológica no fornecimento de infraestrutura, soluções de conectividade e suporte ao desenvolvimento de hardware embarcado para as bóias de monitoramento.</p>
          </div>
        </div>

        {/* KodeLab UMJ — laboratório de desenvolvimento */}
        {SHOW_KODELAB && (
          <div className="supporter-card glass animate-fade-in" style={{ animationDelay: '0.3s' }}>
            <div className="supporter-logo-wrapper kodelab-logo-wrap">
              <img src="/kodelab-white.png" alt="Ícone do KodeLab UMJ" className="kodelab-icon-img" />
              <img src="/kodelab-text-white.png" alt="Nome do KodeLab UMJ" className="kodelab-text-img" />
            </div>
            <div className="supporter-info">
              <h2>Kode.Lab UMJ</h2>
              <p>Laboratório de pesquisa e desenvolvimento da UMJ, responsável pelo suporte técnico no desenvolvimento da plataforma web e integração dos sistemas embarcados do Projeto Sentinela.</p>
            </div>
          </div>
        )}
      </div>

      {/* Impacto dos Apoiadores */}
      <section className="sp-section animate-fade-in">
        <h3 className="sp-section-title">Impacto dos Apoiadores</h3>
        <div className="impact-grid">
          <div className="impact-card glass">
            <span className="impact-number">{carregandoBoias ? <Skeleton className="skeleton-inline" w="1.6ch" h="0.9em" /> : ativas}</span>
            <span className="impact-label">
              {ativas === 1 ? 'Bóia Instalada' : 'Bóias Instaladas'}
              {planejadas > 0 && <><br />+ {planejadas} em Expansão</>}
            </span>
          </div>
          <div className="impact-card glass">
            <span className="impact-number">{carregandoLeituras ? <Skeleton className="skeleton-inline" w="3ch" h="0.9em" /> : fmt(leituras)}</span>
            <span className="impact-label">Leituras nas Últimas 24h</span>
          </div>
          <div className="impact-card glass">
            <span className="impact-number">{carregandoDias ? <Skeleton className="skeleton-inline" w="2.4ch" h="0.9em" /> : fmt(dias)}</span>
            <span className="impact-label">Dias de Monitoramento</span>
          </div>
          <div className="impact-card glass">
            <span className="impact-number">1</span>
            <span className="impact-label">Complexo Estuarino Monitorado</span>
          </div>
        </div>
      </section>

      {/* Áreas de Atuação */}
      <section className="sp-section animate-fade-in">
        <h3 className="sp-section-title">Áreas de Atuação</h3>
        <div className="areas-grid">
          <div className="area-card glass">
            <FlaskConical size={32} color="var(--primary)" />
            <h4>Pesquisa Acadêmica</h4>
            <p>Desenvolvimento de metodologias, análise dos dados e publicação dos resultados científicos obtidos pelo monitoramento contínuo do estuário.</p>
          </div>
          <div className="area-card glass">
            <Cpu size={32} color="var(--warning)" />
            <h4>Hardware & Sensoriamento</h4>
            <p>Projeto e montagem das bóias com ESP32-S3 (Heltec WiFi LoRa 32 V3) e sensores de turbidez, temperatura e pH, em calibração para as águas salobras do estuário alagoano.</p>
          </div>
          <div className="area-card glass">
            <Wifi size={32} color="var(--success)" />
            <h4>Conectividade & Cloud</h4>
            <p>Transmissão das leituras via Wi-Fi e MQTT criptografado (TLS), com armazenamento em banco de séries temporais e painel público em tempo real.</p>
          </div>
          <div className="area-card glass">
            <Leaf size={32} color="#4ade80" />
            <h4>Monitoramento Ambiental</h4>
            <p>Acompanhamento contínuo das condições do estuário para preservação do ecossistema e sustentabilidade da cultura do sururu.</p>
          </div>
        </div>
      </section>

      {/* Como Apoiar */}
      <section className="sp-section animate-fade-in">
        <h3 className="sp-section-title">Como Apoiar</h3>
        <div className="areas-grid">
          <div className="area-card glass">
            <Laptop size={32} color="var(--primary)" />
            <h4>Parceria Tecnológica</h4>
            <p>Contribua com hardware, software ou infraestrutura para a expansão e manutenção das bóias de monitoramento em campo.</p>
          </div>
          <div className="area-card glass">
            <DollarSign size={32} color="var(--warning)" />
            <h4>Patrocínio Financeiro</h4>
            <p>Financie a pesquisa, aquisição de componentes e manutenção contínua do sistema de monitoramento ambiental do estuário.</p>
          </div>
          <div className="area-card glass">
            <Building2 size={32} color="var(--success)" />
            <h4>Apoio Institucional</h4>
            <p>Empresas e órgãos governamentais podem endossar e ampliar o alcance do projeto junto à comunidade e aos órgãos ambientais.</p>
          </div>
          <div className="area-card glass">
            <GraduationCap size={32} color="#4ade80" />
            <h4>Mentoria Técnica</h4>
            <p>Profissionais especializados em IoT, ciência de dados ou ecologia podem contribuir com conhecimento e orientação estratégica.</p>
          </div>
        </div>
      </section>

      <div className="supporters-cta animate-fade-in">
        {/* Vaga vazia: convida a marca a ocupar o espaço. */}
        <div className="cta-vaga" aria-hidden="true">
          <Plus size={22} />
          <span>Sua marca</span>
        </div>
        <h3>Sua marca pode estar <span className="cta-hl">aqui</span></h3>
        <p>Apoie o monitoramento das lagoas Mundaú e Manguaba e tenha sua marca ao lado do projeto.</p>
        <div className="cta-acoes">
          <Link to="/apoie" className="cta-btn cta-btn-amarelo">
            Junte-se à Causa <ArrowRight size={18} />
          </Link>
          <Link to="/monitoramento" className="cta-btn cta-btn-vidro">
            <Activity size={18} /> Ver monitoramento
          </Link>
        </div>
      </div>
    </div>
  );
};

export default SupportersPage;
