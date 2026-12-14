import React from 'react';
import { Link } from 'react-router-dom';
import { Radio, Database, MonitorSmartphone, ShieldAlert, Wind, Waves, ExternalLink } from 'lucide-react';
import { WATER_PARAMS } from '../../config/waterQuality';
import { INSTAGRAM } from '../../config/contact';
import { usePageMeta } from '../../hooks/usePageMeta';
import './DataGuidePage.css';
import Sururu from '../../components/public/Sururu';

// "Entenda os dados": de onde vêm as faixas de referência, o que os dados não
// dizem e perguntas frequentes. As faixas medidas saem de WATER_PARAMS
// (config/waterQuality.js), as mesmas que colorem o Monitoramento; se mudarem
// lá, mudam aqui. Fontes conferidas no texto oficial da CONAMA 357/2005 em
// 2026-12-02.

const CONAMA_URL = 'https://conama.mma.gov.br/?option=com_sisconama&task=arquivo.download&id=450';
const NOSSA_PRAIA_URL = 'https://nossapraia.ima.al.gov.br';

const num = (v) => v.toLocaleString('pt-BR');

// Faixa legível: [0, 40] vira "até 40"; [6.5, 8.5] vira "6,5 – 8,5".
function faixa([min, max], unit) {
  const u = unit ? ` ${unit}` : '';
  return min === 0 ? `até ${num(max)}${u}` : `${num(min)} – ${num(max)}${u}`;
}

const SOBRE = {
  temperatura: {
    oque: 'Regula o metabolismo dos animais e quanto oxigênio a água consegue reter. Água mais quente guarda menos oxigênio.',
    fonte: 'Referência adotada pelo projeto para o estuário. A CONAMA 357 não fixa limite de temperatura para a água das lagoas.',
  },
  ph: {
    oque: 'Mede se a água está ácida ou alcalina. Fora da faixa, a formação das conchas e o equilíbrio químico da água ficam comprometidos.',
    fonte: 'CONAMA 357/2005, Art. 21: águas salobras de classe 1, pH de 6,5 a 8,5. A faixa de atenção (6,0 a 9,0) é o limite das águas doces (Art. 14).',
  },
  turbidez: {
    oque: 'Indica quanta partícula está suspensa na água. Sobe com chuva forte, assoreamento ou despejos e bloqueia a luz.',
    fonte: 'Para águas salobras, a CONAMA 357 pede turbidez "virtualmente ausente", sem número. O projeto usa como referência o limite das águas doces de classe 1, 40 NTU (Art. 14), e trata até 100 NTU (classe 2, Art. 15) como atenção.',
  },
};

const PLANEJADOS = [
  {
    key: 'od',
    label: 'Oxigênio dissolvido',
    Icon: Wind,
    ref: '≥ 5 mg/L',
    oque: 'Quanto oxigênio a fauna tem para respirar. Quedas apontam poluição orgânica e excesso de nutrientes.',
    fonte: 'CONAMA 357/2005, Art. 21: águas salobras de classe 1, não inferior a 5 mg/L.',
  },
  {
    key: 'salinidade',
    label: 'Condutividade e salinidade',
    Icon: Waves,
    ref: '0,5 – 30 ‰',
    oque: 'A mistura de água doce e do mar que define o estuário. O sururu depende dessa faixa salobra.',
    fonte: 'CONAMA 357/2005, Art. 2º: definição de águas salobras, salinidade entre 0,5 ‰ e 30 ‰.',
  },
];

const ETAPAS = [
  { Icon: Radio, titulo: 'Leitura', texto: 'Quando está ligada, a boia lê os sensores e envia os valores a cada 5 segundos.' },
  { Icon: Database, titulo: 'Registro', texto: 'O servidor do projeto, na UMJ, recebe e guarda o histórico das leituras.' },
  { Icon: MonitorSmartphone, titulo: 'Painel', texto: 'O Monitoramento mostra os valores ao vivo e avisa quando a boia está sem sinal.' },
];

const LIMITES = [
  'Não medem bactérias nem coliformes. Por isso não dizem se a água está própria para banho.',
  'Não dizem se o sururu ou o peixe estão próprios para consumo. Isso depende de análise sanitária em laboratório.',
  'Representam o ponto onde a boia está, não a lagoa inteira.',
  'Vêm de uma boia protótipo, com a calibração dos sensores ainda em andamento. Olhe mais a tendência do que um valor isolado.',
  'Não substituem laudo nem análise oficial.',
];

const FAQ = [
  {
    q: 'Posso tomar banho ou pescar na lagoa com base nesses dados?',
    a: (
      <>
        Não. A boia não mede coliformes, que é o que define a balneabilidade. Em Alagoas, quem informa se um ponto está próprio
        para banho é o IMA, no{' '}
        <a href={NOSSA_PRAIA_URL} target="_blank" rel="noopener noreferrer">Nossa Praia</a>, que inclui pontos das lagoas
        Mundaú e Manguaba.
      </>
    ),
  },
  {
    q: 'O sururu está próprio para consumo?',
    a: 'O Sentinela não responde isso. A segurança do sururu depende de análises sanitárias feitas em laboratório. Siga as orientações da vigilância sanitária e dos órgãos de saúde.',
  },
  {
    q: 'Com que frequência os dados atualizam?',
    a: 'Quando a boia está ligada e com conexão, a cada 5 segundos. Se ela perder o sinal, o Monitoramento mostra o aviso "sem sinal".',
  },
  {
    q: 'Onde estão as boias?',
    a: 'Hoje o projeto tem uma boia protótipo, planejada para a Lagoa Mundaú, em fase de testes. As próximas estão previstas para a Mundaú e a Manguaba.',
  },
  {
    q: 'O que é o "Índice de Qualidade da Água" do Monitoramento?',
    a: 'Um resumo de 0 a 100 calculado pelo projeto: a média de quanto cada parâmetro medido está perto da faixa de referência. Não é o IQA oficial usado por órgãos ambientais, que combina nove parâmetros, vários deles de laboratório.',
  },
  {
    q: 'Os dados são abertos?',
    a: (
      <>
        As leituras ao vivo são públicas no <Link to="/monitoramento">Monitoramento</Link>, e o código do projeto é público no
        GitHub. O download do histórico está nos planos.
      </>
    ),
  },
  {
    q: 'Quem faz o Sentinela?',
    a: (
      <>
        Estudantes do Centro Universitário Mário Pontes Jucá (UMJ), no Kode.Lab, com apoio do Programa Centelha 3 Alagoas.
        Conheça <Link to="/equipe">a equipe</Link>.
      </>
    ),
  },
  {
    q: 'Vi um valor estranho. O que faço?',
    a: (
      <>
        Pode ser falha de sensor ou de conexão. Mande para a gente no{' '}
        <a href={INSTAGRAM.url} target="_blank" rel="noopener noreferrer">Instagram {INSTAGRAM.handle}</a>, com o horário
        em que você viu.
      </>
    ),
  },
];

const DataGuidePage = () => {
  usePageMeta(
    'Entenda os dados — Projeto Sentinela',
    'O que a boia do Sentinela mede, de onde vêm as faixas de referência, o que os dados não dizem e perguntas frequentes.',
  );

  return (
    <div className="public-page-container guide-page">
      <header className="guide-header page-hero text-center">
        <h1 className="gradient-text page-title"><Sururu />Entenda os <span className="page-hl">dados</span></h1>
        <p className="subtitle mx-auto">
          O que a boia mede, de onde vêm as faixas de referência e o que esses números não dizem.
        </p>
      </header>

      <section className="guide-section" aria-labelledby="guide-como">
        <h2 id="guide-como" className="guide-title">Do sensor à tela</h2>
        <ol className="guide-steps">
          {ETAPAS.map((e) => {
            const Icon = e.Icon;
            return (
              <li key={e.titulo} className="guide-step glass">
                <span className="guide-step-icon" aria-hidden="true"><Icon size={22} /></span>
                <div>
                  <h3>{e.titulo}</h3>
                  <p>{e.texto}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <section className="guide-section" aria-labelledby="guide-param">
        <h2 id="guide-param" className="guide-title">Parâmetros medidos</h2>
        <p className="guide-lead">
          No Monitoramento, cada leitura ganha um selo: <strong className="lvl lvl-good">Saudável</strong> dentro da faixa de
          referência, <strong className="lvl lvl-warn">Atenção</strong> um pouco fora dela e{' '}
          <strong className="lvl lvl-crit">Crítico</strong> além disso.
        </p>

        <div className="guide-params">
          {WATER_PARAMS.map((p) => {
            const Icon = p.icon;
            const sobre = SOBRE[p.key];
            const { ideal, warning } = p.thresholds;
            return (
              <article key={p.key} className="guide-param glass">
                <header className="guide-param-head">
                  <span className="guide-param-icon" aria-hidden="true"><Icon size={20} /></span>
                  <h3>{p.label}</h3>
                </header>
                {sobre && <p className="guide-param-oque">{sobre.oque}</p>}
                <dl className="guide-levels">
                  <div><dt className="lvl lvl-good">Saudável</dt><dd>{faixa(ideal, p.unit)}</dd></div>
                  <div><dt className="lvl lvl-warn">Atenção</dt><dd>{faixa(warning, p.unit)}</dd></div>
                  <div><dt className="lvl lvl-crit">Crítico</dt><dd>fora disso</dd></div>
                </dl>
                {sobre && <p className="guide-source"><strong>Fonte:</strong> {sobre.fonte}</p>}
              </article>
            );
          })}
        </div>

        <h3 className="guide-subtitle">Próximos sensores</h3>
        <div className="guide-params guide-params-planned">
          {PLANEJADOS.map((p) => {
            const Icon = p.Icon;
            return (
              <article key={p.key} className="guide-param guide-param-planned">
                <header className="guide-param-head">
                  <span className="guide-param-icon" aria-hidden="true"><Icon size={20} /></span>
                  <h3>{p.label}</h3>
                  <span className="guide-planned-badge">Planejado</span>
                </header>
                <p className="guide-param-oque">{p.oque}</p>
                <p className="guide-ref"><span>Referência</span> {p.ref}</p>
                <p className="guide-source"><strong>Fonte:</strong> {p.fonte}</p>
              </article>
            );
          })}
        </div>
      </section>

      <section className="guide-section" aria-labelledby="guide-limites">
        <div className="guide-limits glass">
          <h2 id="guide-limites" className="guide-title guide-title-left">
            <ShieldAlert size={26} aria-hidden="true" />
            <span className="guide-limits-sep" aria-hidden="true" />
            <span>O que estes dados <span className="guide-destaque">não dizem</span></span>
          </h2>
          <ul>
            {LIMITES.map((t) => <li key={t}>{t}</li>)}
          </ul>
        </div>
      </section>

      <section className="guide-section" aria-labelledby="guide-faq">
        <h2 id="guide-faq" className="guide-title guide-faq-title">Perguntas frequentes</h2>
        <div className="guide-faq">
          {FAQ.map((item) => (
            <details key={item.q} className="guide-faq-item">
              <summary>{item.q}</summary>
              <div className="guide-faq-answer">{item.a}</div>
            </details>
          ))}
        </div>
      </section>

      <p className="guide-refs">
        Referência legal:{' '}
        <a href={CONAMA_URL} target="_blank" rel="noopener noreferrer">
          Resolução CONAMA nº 357/2005 <ExternalLink size={13} aria-hidden="true" />
        </a>
      </p>
    </div>
  );
};

export default DataGuidePage;
