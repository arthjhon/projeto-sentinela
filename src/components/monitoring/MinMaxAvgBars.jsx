import React, { useState } from 'react';
import { Ruler } from 'lucide-react';
import { WATER_PARAMS, sessionStats, escalaFaixa, formatParam } from '../../config/waterQuality';
import './monitoring.css';

// Mín / média / máx como FAIXA numa régua: o fundo mostra as faixas saudável
// (verde) e de atenção (amarelo) do parâmetro, e os três valores caem nela.
// Barras com eixo cortado exageravam a diferença (1 °C parecia o dobro); com
// eixo no zero, 25–27 °C ficariam iguais. A régua mostra o que importa: a
// variação e se ela está dentro do saudável.
// Linha da régua num degradê só: vermelho além da atenção (só aparece quando
// as leituras saem dela), amarelo na atenção e, no saudável, verde nas bordas
// e ciano no meio (o saudável sempre encontra o amarelo pelo verde, cores
// vizinhas: ciano → amarelo direto fazia uma mancha clara). Transições suaves
// (SUAVE pontos de % de cada lado) em vez de cortes secos.
const SUAVE = 5;
const COR = { critico: '#ff6b6b', atencao: '#f5c610', verde: '#84e04a', meio: '#3fe0a0', ciano: '#2ad8ff' };
function degradeFaixa(e, espaco) {
  const { atencao: a, ideal: i } = e;
  const st = [];
  const add = (cor, pos) => st.push(`${cor} ${Math.min(100, Math.max(0, pos)).toFixed(1)}%`);
  if (a.de > 0) { add(COR.critico, 0); add(COR.critico, a.de - SUAVE); }
  if (i.de > a.de) { add(COR.atencao, a.de + (a.de > 0 ? SUAVE : 0)); add(COR.atencao, i.de - SUAVE); add(COR.verde, i.de + SUAVE); }
  else add(COR.verde, i.de);
  const meio = (i.de + i.ate) / 2;
  add(COR.meio, i.de + (meio - i.de) * 0.5);
  add(COR.ciano, meio);
  add(COR.meio, meio + (i.ate - meio) * 0.5);
  if (a.ate > i.ate) { add(COR.verde, i.ate - SUAVE); add(COR.atencao, i.ate + SUAVE); add(COR.atencao, a.ate - (a.ate < 100 ? SUAVE : 0)); }
  else add(COR.verde, i.ate);
  if (a.ate < 100) { add(COR.critico, a.ate + SUAVE); add(COR.critico, 100); }
  return `linear-gradient(90deg${espaco ? ' in oklch' : ''}, ${st.join(', ')})`;
}

export default function MinMaxAvgBars({ history }) {
  const [key, setKey] = useState('temperatura');
  const p = WATER_PARAMS.find(x => x.key === key);
  const stats = sessionStats(history)[key];
  const e = stats ? escalaFaixa(key, stats) : null;
  const { ideal, warning } = p.thresholds;
  const marcas = e ? [...new Set([warning[0], ideal[0], ideal[1], warning[1]])] : [];

  return (
    <div className="mon-widget mon-widget-param" style={{ '--c': p.color }}>
      <div className="mon-widget-title" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <Ruler className="mon-widget-title-icon" size={22} aria-hidden="true" />
          Mín / Média / Máx
        </span>
        <span style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {WATER_PARAMS.map(x => (
            <button key={x.key} type="button" onClick={() => setKey(x.key)} aria-pressed={key === x.key}
              className={`mon-pill${key === x.key ? ' is-on' : ''}`} style={{ '--c': x.color }}>
              {x.label}
            </button>
          ))}
        </span>
      </div>
      {!stats ? <div className="mon-empty">Sem leituras ainda…</div> : (
        <div className="mmr" style={{ '--c': p.color }}>
          <dl className="mmr-valores">
            <div><dt>Mín</dt><dd>{formatParam(key, stats.min)}</dd></div>
            <div className="is-media"><dt>Média</dt><dd>{formatParam(key, stats.avg)}</dd></div>
            <div><dt>Máx</dt><dd>{formatParam(key, stats.max)}</dd></div>
          </dl>

          <div className="mmr-regua" role="img"
            aria-label={`${p.label}: mínimo ${formatParam(key, stats.min)}, média ${formatParam(key, stats.avg)}, máximo ${formatParam(key, stats.max)}. Faixa saudável de ${formatParam(key, ideal[0])} a ${formatParam(key, ideal[1])}.`}>
            <span className="mmr-faixa" style={{ '--faixa': degradeFaixa(e, true), '--faixa-srgb': degradeFaixa(e, false) }} />
            <span className="mmr-variacao" style={{ left: `${e.pos(stats.min)}%`, width: `${Math.max(0.6, e.pos(stats.max) - e.pos(stats.min))}%` }} />
            <span className="mmr-ponto" style={{ left: `${e.pos(stats.min)}%` }} title={`Mín ${formatParam(key, stats.min)}`} />
            <span className="mmr-ponto" style={{ left: `${e.pos(stats.max)}%` }} title={`Máx ${formatParam(key, stats.max)}`} />
            <span className="mmr-ponto is-media" style={{ left: `${e.pos(stats.avg)}%` }} title={`Média ${formatParam(key, stats.avg)}`} />
          </div>
          <div className="mmr-marcas" aria-hidden="true">
            {marcas.map(v => (
              <span key={v} style={{ left: `${e.pos(v)}%` }}>{formatParam(key, v, { unidade: false, casas: Number.isInteger(v) ? 0 : 1 })}</span>
            ))}
          </div>

          <p className="mmr-legenda">
            <span><i className="mmr-leg-ideal" /> saudável</span>
            <span><i className="mmr-leg-atencao" /> atenção</span>
            <span><i className="mmr-leg-var" /> variação: {formatParam(key, stats.max - stats.min)}</span>
          </p>
        </div>
      )}
    </div>
  );
}
