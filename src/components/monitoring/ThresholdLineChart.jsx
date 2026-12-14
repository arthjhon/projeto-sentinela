import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ReferenceArea, ResponsiveContainer } from 'recharts';
import { ChartColumn } from 'lucide-react';
import { formatParam, WATER_PARAMS } from '../../config/waterQuality';
import './monitoring.css';

export default function ThresholdLineChart({ history }) {
  const [key, setKey] = useState('temperatura');
  const p = WATER_PARAMS.find(x => x.key === key);
  const [lo, hi] = p.thresholds.ideal;

  return (
    <div className="mon-widget">
      <div className="mon-widget-title" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <ChartColumn className="mon-widget-title-icon" size={22} aria-hidden="true" />
          Série temporal com faixa saudável
        </span>
        <span style={{ display: 'flex', gap: 8 }}>
          {WATER_PARAMS.map(x => (
            <button key={x.key} type="button" onClick={() => setKey(x.key)} aria-pressed={key === x.key}
              className={`mon-pill${key === x.key ? ' is-on' : ''}`} style={{ '--c': x.color }}>
              {x.label}
            </button>
          ))}
        </span>
      </div>
      {history.length === 0 ? (
        <div className="mon-empty">Aguardando os primeiros dados…</div>
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <AreaChart data={history} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              {/* Área em degradê vertical na cor do parâmetro, sumindo embaixo. */}
              <linearGradient id={`faixa-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={p.color} stopOpacity={0.55} />
                <stop offset="100%" stopColor={p.color} stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(120,160,255,0.12)" />
            <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.75)', fontSize: 12 }} tickLine={false}
              axisLine={{ stroke: 'rgba(120,160,255,0.25)' }} interval="preserveStartEnd" tickMargin={8} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.75)', fontSize: 12 }} tickLine={false} axisLine={false} domain={['auto', 'auto']}
              tickFormatter={v => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} />
            <ReferenceArea y1={lo} y2={hi} fill="#22c55e" fillOpacity={0.10} stroke="#22c55e" strokeOpacity={0.25} strokeDasharray="3 3" />
            <Tooltip labelStyle={{ color: '#8aa0b6' }}
              contentStyle={{ background: '#0b1238', color: '#e6f0fa', border: '1px solid rgba(70,120,255,0.35)', borderRadius: 10, fontSize: 13 }}
              separator=": " formatter={v => [formatParam(key, v), p.label]} />
            <Area type="monotone" dataKey={key} stroke={p.color} strokeWidth={3} fill={`url(#faixa-${key})`} fillOpacity={1} dot={false} connectNulls
              style={{ filter: `drop-shadow(0 0 5px ${p.color})` }} /* brilho neon */ />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
