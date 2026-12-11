import React from 'react';
import { computeWQI } from '../../config/waterQuality';
import './monitoring.css';

// "BOA" -> "Boa" (o texto do nível vem em caixa-alta do cálculo).
const rotulo = (nivel) => nivel.charAt(0) + nivel.slice(1).toLowerCase();

// Gauge semicircular desenhado em SVG (determinístico, sem dependência de layout).
export default function WaterQualityIndex({ reading }) {
  const wqi = computeWQI(reading);

  const R = 70, CX = 90, CY = 92, STROKE = 14;
  const len = Math.PI * R;                     // comprimento do semicírculo
  const filled = wqi ? (wqi.score / 100) * len : 0;
  const arc = `M ${CX - R} ${CY} A ${R} ${R} 0 0 1 ${CX + R} ${CY}`;

  return (
    <div className="mon-widget wqi-widget">
      <div className="mon-widget-title">Índice de Qualidade da Água</div>
      <div className="wqi-body">
        {!wqi ? (
          <div className="mon-empty">Aguardando leitura…</div>
        ) : (
          // O tamanho vem do CSS (.wqi-gauge), não de width/height fixos: é ele
          // que mantém o card mais baixo que os de métrica, para a linha do
          // grid ser ditada por eles e as alturas baterem.
          <svg className="wqi-gauge" viewBox="0 0 180 120" role="img"
               aria-label={`Índice de qualidade da água: ${wqi.score} de 100, ${wqi.level}`}>
            <defs>
              {/* Boa: verde-limão à esquerda passando ao ciano à direita. */}
              <linearGradient id="wqi-boa" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#84e04a" />
                <stop offset="55%" stopColor="#3fe0a0" />
                <stop offset="100%" stopColor="#2ad8ff" />
              </linearGradient>
            </defs>
            <path d={arc} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth={STROKE} strokeLinecap="round" />
            <path d={arc} fill="none" stroke={wqi.level === 'BOA' ? 'url(#wqi-boa)' : wqi.color} strokeWidth={STROKE} strokeLinecap="round"
              strokeDasharray={`${filled} ${len}`} />
            <text x={CX} y={CY - 14} textAnchor="middle" fontSize="38" fontWeight="800" fill="#fff">{wqi.score}</text>
            <text x={CX} y={CY + 12} textAnchor="middle" fontSize="15" fontWeight="600" fill="rgba(255,255,255,0.85)">{rotulo(wqi.level)}</text>
          </svg>
        )}
      </div>
    </div>
  );
}
