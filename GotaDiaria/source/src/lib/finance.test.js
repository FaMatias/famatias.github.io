import { describe, it, expect } from 'vitest';
import { simulate, compareFrequencies, scenarios, diaryStats, diaryToCSV } from './finance.js';

describe('simulate', () => {
  it('sin rentabilidad ni comisiones: valor = aportado', () => {
    const r = simulate({ daily: 5, years: 10, annualReturnPct: 0 });
    expect(r.contributed).toBeCloseTo(5 * 365 * 10, 6);
    expect(r.finalValue).toBeCloseTo(r.contributed, 6);
    expect(r.gain).toBeCloseTo(0, 6);
    expect(r.fees).toBe(0);
  });

  it('rentabilidad negativa reduce el saldo por debajo de lo aportado', () => {
    const r = simulate({ daily: 10, years: 5, annualReturnPct: -10 });
    expect(r.finalValue).toBeLessThan(r.contributed);
    expect(r.gain).toBeLessThan(0);
  });

  it('interés compuesto: 1 €/día al 10 % durante 1 año supera lo aportado sin duplicarlo', () => {
    const r = simulate({ daily: 1, years: 1, annualReturnPct: 10 });
    expect(r.contributed).toBeCloseTo(365, 6);
    expect(r.finalValue).toBeGreaterThan(365);
    expect(r.finalValue).toBeLessThan(365 * 1.1); // no todo el dinero estuvo un año entero
  });

  it('comisión fija diaria de 0,50 € sobre 1 € se come la mitad', () => {
    const r = simulate({ daily: 1, years: 1, annualReturnPct: 0, feeFixed: 0.5 });
    expect(r.fees).toBeCloseTo(182.5, 6);
    expect(r.finalValue).toBeCloseTo(182.5, 6);
    expect(r.feeSharePct).toBeCloseTo(50, 6);
  });

  it('comisión porcentual escala con la aportación', () => {
    const r = simulate({ daily: 10, years: 1, annualReturnPct: 0, feePct: 1 });
    expect(r.fees).toBeCloseTo(36.5, 6);
  });

  it('inflación: valor real = final / (1+i)^años', () => {
    const r = simulate({ daily: 5, years: 10, annualReturnPct: 0, inflationPct: 2 });
    expect(r.realValue).toBeCloseTo(r.finalValue / Math.pow(1.02, 10), 6);
    expect(r.realValue).toBeLessThan(r.finalValue);
  });

  it('serie anual tiene años+1 puntos y empieza en cero', () => {
    const r = simulate({ daily: 3, years: 7 });
    expect(r.yearly).toHaveLength(8);
    expect(r.yearly[0]).toEqual({ year: 0, contributed: 0, fees: 0, value: 0 });
    expect(r.yearly[7].contributed).toBeCloseTo(r.contributed, 6);
  });
});

describe('compareFrequencies', () => {
  it('mismo total aportado en las tres frecuencias', () => {
    const rows = compareFrequencies({ daily: 5, years: 10, annualReturnPct: 3, feeFixed: 1 });
    for (const row of rows) expect(row.contributed).toBeCloseTo(5 * 365 * 10, 4);
    expect(rows.map((r) => r.opsPerYear)).toEqual([365, 52, 12]);
  });

  it('con comisión fija, diario paga muchas más comisiones que mensual', () => {
    const [d, , m] = compareFrequencies({ daily: 5, years: 10, feeFixed: 1 });
    expect(d.fees).toBeCloseTo(3650, 4);
    expect(m.fees).toBeCloseTo(120, 4);
    expect(d.finalValue).toBeLessThan(m.finalValue);
  });

  it('sin comisiones, las tres frecuencias dan resultados parecidos', () => {
    const rows = compareFrequencies({ daily: 5, years: 10, annualReturnPct: 4 });
    const values = rows.map((r) => r.finalValue);
    expect(Math.max(...values) - Math.min(...values)).toBeLessThan(rows[0].contributed * 0.02);
  });
});

describe('scenarios', () => {
  it('ordena pesimista < base < optimista con rentabilidades crecientes', () => {
    const [p, b, o] = scenarios({ daily: 5, years: 10 }, { pesimista: -3, base: 2, optimista: 6 });
    expect(p.result.finalValue).toBeLessThan(b.result.finalValue);
    expect(b.result.finalValue).toBeLessThan(o.result.finalValue);
  });
});

describe('diario', () => {
  const entries = [
    { date: '2026-12-25', amount: 5, note: 'a' },
    { date: '2026-12-26', amount: 5, note: 'b "con comillas"' },
    { date: '2026-12-27', amount: 3, note: '' },
  ];
  it('total, cantidad y racha', () => {
    const s = diaryStats(entries, new Date('2026-12-27T12:00:00Z'));
    expect(s.total).toBe(13);
    expect(s.count).toBe(3);
    expect(s.streak).toBe(3);
  });
  it('racha rota si falta un día', () => {
    const s = diaryStats(entries, new Date('2026-12-30T12:00:00Z'));
    expect(s.streak).toBe(0);
  });
  it('CSV con cabecera y escape de comillas', () => {
    const csv = diaryToCSV(entries);
    expect(csv.split('\n')[0]).toBe('fecha,importe_eur,nota');
    expect(csv).toContain('"b ""con comillas"""');
  });
});
