import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Brush, ResponsiveContainer } from 'recharts';
import { Activity, Play } from 'lucide-react';
import { WATER_PARAMS, formatParam } from '../../config/waterQuality';
import './monitoring.css';

export default function InteractiveChart({ history, paused, onTogglePause }) {
  const [visible, setVisible] = useState(() => Object.fromEntries(WATER_PARAMS.map(p => [p.key, true])));
  const toggle = k => setVisible(v => ({ ...v, [k]: !v[k] }));

  return (
    <div className="mon-widget">
      <div className="mon-widget-title" style={{ justifyContent: 'space-between' }}>
        <span className="mon-legend">
          {WATER_PARAMS.map(p => (
            <button key={p.key} type="button" onClick={() => toggle(p.key)} aria-pressed={visible[p.key]}
              className={`mon-legend-btn${visible[p.key] ? '' : ' is-off'}`} style={{ '--c': p.color }}>
              <span className="dot" aria-hidden="true" />
              {p.label}
            </button>
          ))}
        </span>
        <button type="button" onClick={onTogglePause} title={paused ? 'Retomar' : 'Pausar'}
          className={`mon-live-btn${paused ? ' is-paused' : ''}`}>
          {paused ? <Play size={15} aria-hidden="true" /> : <Activity size={15} aria-hidden="true" />}
          {paused ? 'Pausado' : 'Ao vivo'}
          <span className="dot" aria-hidden="true" />
        </button>
      </div>
      {history.length === 0 ? (
        <div className="mon-empty">Aguardando os primeiros dados…</div>
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={history} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke="rgba(120,160,255,0.12)" />
            <XAxis dataKey="time" tick={{ fill: 'rgba(255,255,255,0.75)', fontSize: 12 }} tickLine={false}
              axisLine={{ stroke: 'rgba(120,160,255,0.25)' }} interval="preserveStartEnd" tickMargin={8} />
            <YAxis tick={{ fill: 'rgba(255,255,255,0.75)', fontSize: 12 }} tickLine={false} axisLine={false} domain={['auto', 'auto']}
              tickFormatter={v => v.toLocaleString('pt-BR', { maximumFractionDigits: 2 })} />
            <Tooltip contentStyle={{ background: '#0b1238', color: '#e6f0fa', border: '1px solid rgba(70,120,255,0.35)', borderRadius: 10, fontSize: 12 }}
              labelStyle={{ color: 'rgba(255,255,255,0.75)' }} separator=": "
              formatter={(v, nome, item) => [formatParam(item.dataKey, v), nome]} />
            {WATER_PARAMS.filter(p => visible[p.key]).map(p => (
              <Line key={p.key} type="monotone" dataKey={p.key} name={p.label} stroke={p.color}
                strokeWidth={3} dot={false} connectNulls isAnimationActive={false}
                style={{ filter: `drop-shadow(0 0 5px ${p.color})` }} /* brilho neon */ />
            ))}
            <Brush dataKey="time" height={22} stroke="rgba(42,216,255,0.55)" fill="rgba(15,26,74,0.6)" travellerWidth={8} />
          </LineChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
