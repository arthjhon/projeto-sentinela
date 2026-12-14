import React, { useState } from 'react';
import { ChartColumnIncreasing } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { WATER_PARAMS, histogramBins, formatParam } from '../../config/waterQuality';
import './monitoring.css';

export default function Histogram({ history }) {
  const [key, setKey] = useState('temperatura');
  const p = WATER_PARAMS.find(x => x.key === key);
  const bins = histogramBins(history, key, 8);

  return (
    <div className="mon-widget mon-widget-param" style={{ '--c': p.color }}>
      <div className="mon-widget-title" style={{ justifyContent: 'space-between' }}>
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
          <ChartColumnIncreasing className="mon-widget-title-icon" size={22} aria-hidden="true" />
          Distribuição das leituras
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
      {bins.length === 0 ? <div className="mon-empty">Sem leituras ainda…</div> : (
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={bins} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <defs>
              {/* Barras em degradê vertical na cor do parâmetro, como a área da série temporal. */}
              <linearGradient id={`barras-${key}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={p.color} stopOpacity={0.95} />
                <stop offset="100%" stopColor={p.color} stopOpacity={0.18} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(120,160,255,0.12)" />
            <XAxis dataKey="label" tick={{ fill: 'rgba(255,255,255,0.75)', fontSize: 12 }} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: 'rgba(255,255,255,0.75)', fontSize: 12 }} tickLine={false} axisLine={false} />
            <Tooltip cursor={{ fill: 'rgba(255,255,255,0.03)' }}
              labelStyle={{ color: 'rgba(255,255,255,0.75)', marginBottom: 4 }}
              itemStyle={{ color: '#e6f0fa' }}
              contentStyle={{ background: '#0b1238', color: '#e6f0fa', border: '1px solid rgba(70,120,255,0.35)', borderRadius: 10, fontSize: 12 }}
              separator=": "
              labelFormatter={(_, itens) => {
                const b = itens?.[0]?.payload;
                return b ? `${formatParam(key, b.inicio, { unidade: false })} a ${formatParam(key, b.fim)}` : '';
              }}
              formatter={v => [v === 1 ? '1 leitura' : `${v} leituras`, 'Leituras']} />
            <Bar dataKey="count" fill={`url(#barras-${key})`} radius={[6, 6, 0, 0]}
              style={{ filter: `drop-shadow(0 0 6px ${p.color}66)` }} /* brilho neon leve */ />
          </BarChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
