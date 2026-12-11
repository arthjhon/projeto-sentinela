import { describe, it, expect } from 'vitest';
import { classifyParam, computeWQI, sessionStats, histogramBins, formatParam, escalaFaixa, WATER_PARAMS } from './waterQuality';

describe('classifyParam', () => {
  it('classifica pH dentro do ideal como good', () => {
    expect(classifyParam('ph', 7.5).level).toBe('good');
  });
  it('classifica pH em atenção', () => {
    expect(classifyParam('ph', 8.7).level).toBe('warning');
  });
  it('classifica pH crítico', () => {
    expect(classifyParam('ph', 9.5).level).toBe('critical');
  });
  it('classifica turbidez alta como crítica', () => {
    expect(classifyParam('turbidez', 150).level).toBe('critical');
  });
  it('retorna null para valor ausente', () => {
    expect(classifyParam('ph', null)).toBeNull();
  });
});

describe('computeWQI', () => {
  it('dá 100/BOA quando tudo está no ideal', () => {
    const r = computeWQI({ temperatura: 26, ph: 7.5, turbidez: 10 });
    expect(r.score).toBe(100);
    expect(r.level).toBe('BOA');
  });
  it('cai para RUIM quando há parâmetro crítico', () => {
    const r = computeWQI({ temperatura: 40, ph: 9.8, turbidez: 200 });
    expect(r.score).toBeLessThan(50);
    expect(r.level).toBe('RUIM');
  });
  it('retorna null sem leitura', () => {
    expect(computeWQI(null)).toBeNull();
  });
});

describe('sessionStats', () => {
  it('calcula min/max/avg por parâmetro', () => {
    const h = [
      { temperatura: 20, ph: 7, turbidez: 10 },
      { temperatura: 30, ph: 8, turbidez: 20 },
    ];
    const s = sessionStats(h);
    expect(s.temperatura).toEqual({ min: 20, max: 30, avg: 25 });
    expect(s.ph.avg).toBe(7.5);
  });
  it('ignora nulos', () => {
    const s = sessionStats([{ temperatura: null, ph: 7, turbidez: 10 }]);
    expect(s.temperatura).toBeNull();
    expect(s.ph.avg).toBe(7);
  });
});

describe('histogramBins', () => {
  it('agrupa leituras em bins', () => {
    const h = [{ ph: 6 }, { ph: 7 }, { ph: 7 }, { ph: 8 }];
    const bins = histogramBins(h, 'ph', 4);
    expect(bins.reduce((s, b) => s + b.count, 0)).toBe(4);
    expect(bins.length).toBe(4);
  });
  it('retorna [] sem dados', () => {
    expect(histogramBins([], 'ph', 4)).toEqual([]);
  });
});

describe('WATER_PARAMS', () => {
  it('tem os 3 parâmetros', () => {
    expect(WATER_PARAMS.map(p => p.key)).toEqual(['temperatura', 'ph', 'turbidez']);
  });
});

describe('formatParam', () => {
  it('usa vírgula, as casas do parâmetro e a unidade', () => {
    expect(formatParam('temperatura', 26.25)).toBe('26,3 °C');
    expect(formatParam('ph', 7.4)).toBe('7,40');
    expect(formatParam('turbidez', 12, { unidade: false })).toBe('12,0');
  });
  it('sem valor vira travessão', () => {
    expect(formatParam('ph', null)).toBe('—');
  });
});

describe('histogramBins (rótulos)', () => {
  it('rótulos não se repetem quando o passo é menor que as casas do parâmetro', () => {
    const h = [26.4, 26.45, 26.5, 26.6, 26.7, 26.9].map((t) => ({ temperatura: t }));
    const rotulos = histogramBins(h, 'temperatura', 8).map((b) => b.label);
    expect(new Set(rotulos).size).toBe(rotulos.length);
  });
  it('cada bin tem início, fim e rótulo pt-BR', () => {
    const bins = histogramBins([{ temperatura: 25.9 }, { temperatura: 26.7 }], 'temperatura', 2);
    expect(bins[0]).toMatchObject({ inicio: 25.9, label: '25,9' });
    expect(bins[0].fim).toBeCloseTo(26.3);
    expect(bins[1].label).toBe('26,3');
  });
});

describe('escalaFaixa', () => {
  it('cobre a faixa de atenção e os dados, em porcentagem da régua', () => {
    const e = escalaFaixa('temperatura', { min: 25.1, avg: 26.3, max: 26.8 });
    expect(e.pos(e.lo)).toBeCloseTo(0);
    expect(e.pos(e.hi)).toBeCloseTo(100);
    expect(e.lo).toBeLessThanOrEqual(18);
    expect(e.hi).toBeGreaterThanOrEqual(32);
    expect(e.ideal.de).toBeLessThan(e.ideal.ate);
    expect(e.pos(26.3)).toBeGreaterThan(e.ideal.de);
    expect(e.pos(26.3)).toBeLessThan(e.ideal.ate);
  });
  it('estica a régua quando o dado sai da faixa de atenção', () => {
    const e = escalaFaixa('turbidez', { min: 10, avg: 90, max: 180 });
    expect(e.hi).toBeGreaterThanOrEqual(180);
    expect(e.pos(180)).toBeLessThanOrEqual(100);
  });
  it('nenhum ponto sai da régua', () => {
    const e = escalaFaixa('ph', { min: 2, avg: 7, max: 13 });
    for (const v of [2, 7, 13]) {
      expect(e.pos(v)).toBeGreaterThanOrEqual(0);
      expect(e.pos(v)).toBeLessThanOrEqual(100);
    }
  });
});

describe('cores dos parâmetros', () => {
  it('não usam as cores de estado (verde, amarelo, vermelho)', () => {
    const estado = ['#22c55e', '#eab308', '#ef4444', '#f5c610', '#a3e635'];
    for (const p of WATER_PARAMS) expect(estado).not.toContain(p.color.toLowerCase());
  });
});
