import React, { useState } from 'react';
import { WATER_PARAMS, sessionStats, escalaFaixa, formatParam } from '../../config/waterQuality';
import './monitoring.css';

// Mín / média / máx como FAIXA numa régua: o fundo mostra as faixas saudável
// (verde) e de atenção (amarelo) do parâmetro, e os três valores caem nela.
// Barras com eixo cortado exageravam a diferença (1 °C parecia o dobro); com
// eixo no zero, 25–27 °C ficariam iguais. A régua mostra o que importa: a
// variação e se ela está dentro do saudável.
export default function MinMaxAvgBars({ history }) {
  const [key, setKey] = useState('temperatura');
  const p = WATER_PARAMS.find(x => x.key === key);
  const stats = sessionStats(history)[key];
  const e = stats ? escalaFaixa(key, stats) : null;
  const { ideal, warning } = p.thresholds;
  const marcas = e ? [...new Set([warning[0], ideal[0], ideal[1], warning[1]])] : [];

  return (
    <div className="mon-widget">
      <div className="mon-widget-title" style={{ justifyContent: 'space-between' }}>
        <span>Mín / Média / Máx</span>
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
            <span className="mmr-trilho" />
            <span className="mmr-atencao" style={{ left: `${e.atencao.de}%`, width: `${e.atencao.ate - e.atencao.de}%` }} />
            <span className="mmr-ideal" style={{ left: `${e.ideal.de}%`, width: `${e.ideal.ate - e.ideal.de}%` }} />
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
