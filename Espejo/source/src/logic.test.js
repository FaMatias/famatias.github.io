import { describe, it, expect } from 'vitest';
import {
  valueGap, weightedGap, valuesSummary, energyBalance, energyByActivity,
  weightedScores, decisionVerdict, sensitivity, decisionStats,
  validateImport, exampleState, emptyState,
} from './logic.js';

const decision = () => ({
  options: [{ id: 'a', name: 'A' }, { id: 'b', name: 'B' }],
  criteria: [
    { id: 'c1', name: 'Dinero', weight: 10 },
    { id: 'c2', name: 'Tiempo', weight: 0 },
  ],
  scores: { a: { c1: 8, c2: 0 }, b: { c1: 6, c2: 10 } },
  biases: { miedo: true },
});

describe('valores', () => {
  it('calcula brecha y brecha ponderada', () => {
    expect(valueGap({ importance: 10, coherence: 6 })).toBe(4);
    expect(weightedGap({ importance: 10, coherence: 6 })).toBe(40);
    expect(valueGap({ importance: 5, coherence: 8 })).toBe(-3);
  });
  it('resume coherencia ponderada y mayor brecha', () => {
    const s = valuesSummary([
      { name: 'Familia', importance: 10, coherence: 5 },
      { name: 'Salud', importance: 5, coherence: 10 },
    ]);
    expect(s.weightedCoherence).toBe(6.7);
    expect(s.biggestGap.name).toBe('Familia');
    expect(valuesSummary([])).toBeNull();
  });
});

describe('energía', () => {
  const entries = [
    { activity: 'Caminar', delta: 4, date: '2026-12-26' },
    { activity: 'caminar', delta: 2, date: '2026-12-25' },
    { activity: 'Redes', delta: -5, date: '2026-12-20' },
  ];
  it('balance total y por ventana de días', () => {
    expect(energyBalance(entries)).toMatchObject({ positive: 6, negative: -5, net: 1 });
    const now = new Date('2026-12-27T12:00:00');
    expect(energyBalance(entries, { sinceDays: 3, now }).net).toBe(6);
  });
  it('agrupa por actividad sin distinguir mayúsculas', () => {
    const by = energyByActivity(entries);
    expect(by[0]).toMatchObject({ total: 6, count: 2, average: 3 });
    expect(by[1].total).toBe(-5);
  });
});

describe('matriz ponderada', () => {
  it('normaliza pesos: un criterio con peso 0 no influye', () => {
    const r = weightedScores(decision());
    expect(r[0]).toMatchObject({ name: 'A', total: 8 });
    expect(r[1].total).toBe(6);
  });
  it('veredicto con margen y empate técnico', () => {
    expect(decisionVerdict(decision())).toMatchObject({ margin: 2, tie: false });
    const d = decision(); d.scores.b.c1 = 7.9;
    expect(decisionVerdict(d).tie).toBe(true);
  });
  it('sensibilidad: sin el criterio principal cambia el ganador', () => {
    const d = decision();
    d.criteria[1].weight = 5; // Tiempo también pesa algo
    const s = sensitivity(d);
    expect(s.mainCriterion.name).toBe('Dinero');
    expect(s.scenarios.find((x) => x.factor === 0).winner).toBe('B');
    expect(s.robust).toBe(false);
  });
  it('sensibilidad robusta cuando una opción domina en todo', () => {
    const d = decision();
    d.scores = { a: { c1: 10, c2: 10 }, b: { c1: 2, c2: 2 } };
    d.criteria[1].weight = 5;
    expect(sensitivity(d).robust).toBe(true);
  });
});

describe('patrones', () => {
  it('cuenta revisadas, aciertos y sesgos sin inventar', () => {
    const stats = decisionStats([
      { chosen: 'a', outcomeRating: 'mejor', confidence: 80, biases: { miedo: true } },
      { chosen: 'b', outcomeRating: 'peor', confidence: 60, biases: { miedo: true, urgencia: true } },
      { chosen: 'c', reviewDate: '2020-01-01' },
      {},
    ], new Date('2026-12-27T12:00:00'));
    expect(stats).toMatchObject({ total: 4, decided: 3, reviewed: 2, pendingReview: 1, okRate: 50, avgConfidence: 70 });
    expect(stats.topBiases[0]).toMatchObject({ key: 'miedo', count: 2 });
  });
  it('sin datos devuelve ceros y nulos, no porcentajes falsos', () => {
    const stats = decisionStats([]);
    expect(stats.okRate).toBeNull();
    expect(stats.avgConfidence).toBeNull();
  });
});

describe('importar y ejemplo', () => {
  it('valida estructura', () => {
    expect(validateImport(emptyState()).ok).toBe(true);
    expect(validateImport({ values: [] }).ok).toBe(false);
    expect(validateImport(null).ok).toBe(false);
  });
  it('el ejemplo es coherente: ids de la matriz existen', () => {
    const ex = exampleState();
    expect(ex.isExample).toBe(true);
    for (const d of ex.decisions) {
      const ranking = weightedScores(d);
      expect(ranking).toHaveLength(d.options.length);
      expect(ranking[0].total).toBeGreaterThan(0);
    }
  });
});
