import React, { useId } from 'react';
import { Activity, Check, Clock, Cpu, MemoryStick, Timer, Wifi } from 'lucide-react';
import './monitoring.css';
import './DeviceHealth.css';

function fmtUptime(s) {
  if (s == null) return '--';
  const d = Math.floor(s / 86400), h = Math.floor((s % 86400) / 3600), m = Math.floor((s % 3600) / 60);
  return d > 0 ? `${d}d ${h}h` : h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function Item({ icon, label, value }) {
  const recebido = value !== '--';
  return (
    <div className="dh-item">
      <span className="dh-icon" aria-hidden="true">{React.createElement(icon, { size: 22 })}</span>
      <div className="dh-text">
        <span className="dh-label">{label}</span>
        <strong className="dh-value">{value}</strong>
      </div>
      <span
        className={`dh-check${recebido ? ' is-ok' : ''}`}
        role="img"
        aria-label={recebido ? 'Leitura recebida' : 'Sem leitura'}
      >
        {recebido && <Check size={16} strokeWidth={3} aria-hidden="true" />}
      </span>
    </div>
  );
}

export default function DeviceHealth({ status, battery }) {
  // Sem ':' nem '«»' do useId: o id vai dentro de url(#...).
  const uid = `dh${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  // Duas colunas, como no layout de referência: rede e sistema à esquerda,
  // recursos à direita.
  const colunas = [
    [
      { icon: Wifi, label: 'Sinal RSSI', value: status?.rssi != null ? `${status.rssi.toFixed(0)} dBm` : '--' },
      { icon: Clock, label: 'Uptime', value: fmtUptime(status?.uptime) },
      { icon: Cpu, label: 'Firmware', value: status?.firmware ?? '--' },
    ],
    [
      { icon: MemoryStick, label: 'Memória livre', value: status?.free_heap != null ? `${(status.free_heap / 1024).toFixed(0)} KB` : '--' },
      { icon: Timer, label: 'Latência MQTT', value: status?.mqtt_latency != null ? `${status.mqtt_latency} ms` : '--' },
    ],
  ];

  const temBateria = battery != null;
  const bat = temBateria ? Math.max(0, Math.min(100, battery)) : 0;
  const baixa = temBateria && bat <= 20;

  // Anel da bateria: trilho fixo + arco proporcional à carga.
  const R = 52, C = 2 * Math.PI * R;
  const filled = (bat / 100) * C;

  return (
    <section className="mon-widget dh-card" aria-labelledby={`${uid}-titulo`}>
      <header className="dh-head">
        <Activity className="dh-head-icon" size={22} aria-hidden="true" />
        <h3 className="dh-title" id={`${uid}-titulo`}>Saúde do dispositivo</h3>
        <span className="dh-head-line" aria-hidden="true" />
      </header>

      <div className="dh-body">
        <div className="dh-gauge">
          <svg viewBox="0 0 140 140" role="img" aria-label={temBateria ? `Bateria em ${bat}%` : 'Bateria sem leitura'}>
            <defs>
              {/* Em coordenadas do círculo antes do rotate(-90): o lado
                  direito vira o topo. Amarelo no começo do arco, depois
                  ciano e azul. */}
              <linearGradient id={`${uid}-arco`} x1="0" y1="0.5" x2="1" y2="0.5">
                <stop offset="0%" stopColor="#1f6fe0" />
                <stop offset="50%" stopColor="#2ad8ff" />
                <stop offset="82%" stopColor="#2ad8ff" />
                <stop offset="100%" stopColor="#f5c610" />
              </linearGradient>
            </defs>
            <circle className="dh-gauge-halo" cx="70" cy="70" r="66" />
            <circle className="dh-gauge-track" cx="70" cy="70" r={R} />
            {temBateria && (
              <circle
                className={`dh-gauge-arc${baixa ? ' is-baixa' : ''}`}
                cx="70" cy="70" r={R}
                stroke={baixa ? undefined : `url(#${uid}-arco)`}
                strokeDasharray={`${filled} ${C}`}
                transform="rotate(-90 70 70)"
              />
            )}
          </svg>
          <div className="dh-gauge-text" aria-hidden="true">
            <strong>{temBateria ? `${bat}%` : '--'}</strong>
            <span>Bateria</span>
          </div>
        </div>

        {colunas.map((col, i) => (
          <div className="dh-col" key={i}>
            {col.map(s => <Item key={s.label} {...s} />)}
          </div>
        ))}
      </div>
    </section>
  );
}
