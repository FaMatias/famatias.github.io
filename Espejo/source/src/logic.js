// Lógica pura de Espejo. Sin DOM, sin localStorage: todo testeable.

export const VALUES_CATALOG = [
  'Familia', 'Salud', 'Libertad', 'Estabilidad', 'Aprendizaje', 'Creatividad',
  'Amistad', 'Pareja', 'Trabajo con sentido', 'Dinero', 'Tiempo libre',
  'Naturaleza', 'Honestidad', 'Justicia', 'Aventura', 'Tranquilidad',
  'Reconocimiento', 'Autonomía', 'Comunidad', 'Espiritualidad', 'Humor',
  'Disciplina', 'Generosidad', 'Seguridad', 'Curiosidad', 'Orgullo propio',
];

export const BIASES = [
  { key: 'confirmacion', name: 'Sesgo de confirmación', hint: '¿Buscaste solo datos que confirman lo que ya querías?' },
  { key: 'coste-hundido', name: 'Coste hundido', hint: '¿Seguís por lo ya invertido, aunque hoy no lo elegirías de cero?' },
  { key: 'miedo', name: 'Miedo disfrazado de prudencia', hint: '¿La opción «segura» es segura, o solo es la que menos miedo da?' },
  { key: 'urgencia', name: 'Urgencia falsa', hint: '¿Hay un plazo real, o te lo estás inventando para salir de la duda?' },
  { key: 'aprobacion', name: 'Aprobación ajena', hint: '¿Elegirías lo mismo si nadie se enterara nunca?' },
  { key: 'reciente', name: 'Lo último que pasó', hint: '¿Un hecho reciente y vistoso está pesando más que tu historia completa?' },
  { key: 'optimismo', name: 'Optimismo sin plan B', hint: '¿Tu escenario principal asume que todo sale bien a la primera?' },
  { key: 'identidad', name: 'Identidad', hint: '¿Estás defendiendo una idea de quién sos, en vez de mirar qué te conviene?' },
];

export const uid = () =>
  (globalThis.crypto?.randomUUID ? globalThis.crypto.randomUUID() : `id-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`);

export const clamp = (n, min, max) => Math.min(max, Math.max(min, Number(n) || 0));

export function emptyState() {
  return { version: 1, isExample: false, values: [], energy: [], decisions: [] };
}

/* ---------------- Valores ---------------- */

// Brecha: cuánto importa menos cuánto lo estás viviendo hoy.
export function valueGap(v) {
  return clamp(v.importance, 0, 10) - clamp(v.coherence, 0, 10);
}

// Brecha ponderada: una brecha en un valor central pesa más.
export function weightedGap(v) {
  return valueGap(v) * clamp(v.importance, 0, 10);
}

export function valuesSummary(values = []) {
  if (!values.length) return null;
  const sortedByGap = [...values].sort((a, b) => weightedGap(b) - weightedGap(a));
  const totalImportance = values.reduce((s, v) => s + clamp(v.importance, 0, 10), 0);
  const weightedCoherence = totalImportance
    ? values.reduce((s, v) => s + clamp(v.coherence, 0, 10) * clamp(v.importance, 0, 10), 0) / totalImportance
    : 0;
  const aligned = values.filter((v) => Math.abs(valueGap(v)) <= 1).length;
  return {
    count: values.length,
    weightedCoherence: round1(weightedCoherence),
    biggestGap: sortedByGap[0],
    mostAligned: [...values].sort((a, b) => Math.abs(valueGap(a)) - Math.abs(valueGap(b)))[0],
    aligned,
    sortedByGap,
  };
}

/* ---------------- Energía ---------------- */

export function energyBalance(entries = [], { sinceDays = null, now = new Date() } = {}) {
  let list = entries;
  if (sinceDays != null) {
    const cutoff = new Date(now); cutoff.setDate(cutoff.getDate() - sinceDays);
    list = entries.filter((e) => new Date(`${e.date}T12:00:00`) >= cutoff);
  }
  const positive = list.filter((e) => e.delta > 0).reduce((s, e) => s + e.delta, 0);
  const negative = list.filter((e) => e.delta < 0).reduce((s, e) => s + e.delta, 0);
  return { count: list.length, positive, negative, net: positive + negative };
}

export function energyByActivity(entries = []) {
  const map = new Map();
  for (const e of entries) {
    const key = (e.activity || '').trim().toLowerCase();
    if (!key) continue;
    const cur = map.get(key) || { activity: e.activity.trim(), total: 0, count: 0 };
    cur.total += clamp(e.delta, -5, 5);
    cur.count += 1;
    map.set(key, cur);
  }
  return [...map.values()]
    .map((a) => ({ ...a, average: round1(a.total / a.count) }))
    .sort((a, b) => b.total - a.total);
}

/* ---------------- Decisiones: matriz ponderada ---------------- */

// Puntaje ponderado normalizado a 0-10. Los pesos se normalizan solos:
// da igual si suman 100 o 7, lo que importa es la proporción.
export function weightedScores(decision, weightOverrides = {}) {
  const criteria = decision.criteria || [];
  const weightOf = (c) => Math.max(0, weightOverrides[c.id] ?? clamp(c.weight, 0, 10));
  const totalWeight = criteria.reduce((s, c) => s + weightOf(c), 0);
  return (decision.options || []).map((opt) => {
    let total = 0;
    const detail = criteria.map((c) => {
      const score = clamp(decision.scores?.[opt.id]?.[c.id] ?? 0, 0, 10);
      const contribution = totalWeight ? (score * weightOf(c)) / totalWeight : 0;
      total += contribution;
      return { criterionId: c.id, score, weight: weightOf(c), contribution: round2(contribution) };
    });
    return { optionId: opt.id, name: opt.name, total: round2(total), detail };
  }).sort((a, b) => b.total - a.total);
}

export function decisionVerdict(decision) {
  const ranking = weightedScores(decision);
  if (ranking.length < 2) return { ranking, winner: ranking[0] || null, margin: 0, tie: false };
  const margin = round2(ranking[0].total - ranking[1].total);
  return { ranking, winner: ranking[0], margin, tie: margin < 0.25 };
}

// Sensibilidad: qué pasa con el ganador si el criterio principal
// pesa la mitad, el doble o desaparece. Si el ganador no cambia,
// la decisión es robusta; si cambia, ahí está la verdadera discusión.
export function sensitivity(decision) {
  const criteria = decision.criteria || [];
  if (!criteria.length || (decision.options || []).length < 2) return null;
  const main = [...criteria].sort((a, b) => b.weight - a.weight)[0];
  const scenarios = [
    { label: `Sin «${main.name}»`, factor: 0 },
    { label: `«${main.name}» a la mitad`, factor: 0.5 },
    { label: 'Como está ahora', factor: 1 },
    { label: `«${main.name}» el doble`, factor: 2 },
    { label: `«${main.name}» el triple`, factor: 3 },
  ].map((s) => {
    const ranking = weightedScores(decision, { [main.id]: clamp(main.weight, 0, 10) * s.factor });
    return { ...s, winner: ranking[0]?.name || '—', winnerTotal: ranking[0]?.total ?? 0, ranking };
  });
  const baseWinner = scenarios[2].winner;
  const robust = scenarios.every((s) => s.winner === baseWinner);
  return { mainCriterion: main, scenarios, robust, baseWinner };
}

/* ---------------- Patrones (sin diagnósticos) ---------------- */

export function decisionStats(decisions = [], now = new Date()) {
  const decided = decisions.filter((d) => d.chosen);
  const reviewed = decisions.filter((d) => d.outcomeRating);
  const today = now.toISOString().slice(0, 10);
  const pendingReview = decided.filter((d) => !d.outcomeRating && d.reviewDate && d.reviewDate <= today);
  const better = reviewed.filter((d) => d.outcomeRating === 'mejor').length;
  const asExpected = reviewed.filter((d) => d.outcomeRating === 'igual').length;
  const worse = reviewed.filter((d) => d.outcomeRating === 'peor').length;
  // Calibración simple: confianza media declarada vs. proporción de
  // resultados «igual o mejor». Solo descriptivo, con n visible.
  const withConfidence = reviewed.filter((d) => d.confidence != null && d.confidence !== '');
  const avgConfidence = withConfidence.length
    ? Math.round(withConfidence.reduce((s, d) => s + clamp(d.confidence, 0, 100), 0) / withConfidence.length)
    : null;
  const okRate = reviewed.length ? Math.round(((better + asExpected) / reviewed.length) * 100) : null;

  const biasCounts = {};
  for (const d of decisions) {
    for (const [key, on] of Object.entries(d.biases || {})) {
      if (on) biasCounts[key] = (biasCounts[key] || 0) + 1;
    }
  }
  const topBiases = Object.entries(biasCounts)
    .map(([key, count]) => ({ key, count, name: BIASES.find((b) => b.key === key)?.name || key }))
    .sort((a, b) => b.count - a.count);

  return {
    total: decisions.length,
    open: decisions.length - decided.length,
    decided: decided.length,
    reviewed: reviewed.length,
    pendingReview: pendingReview.length,
    better, asExpected, worse, avgConfidence, okRate, topBiases,
  };
}

/* ---------------- Importar / exportar ---------------- */

export function validateImport(data) {
  if (!data || typeof data !== 'object') return { ok: false, error: 'El archivo no contiene un objeto válido.' };
  for (const key of ['values', 'energy', 'decisions']) {
    if (!Array.isArray(data[key])) return { ok: false, error: `Falta la lista «${key}» o no es una lista.` };
  }
  return {
    ok: true,
    state: {
      version: 1,
      isExample: Boolean(data.isExample),
      values: data.values,
      energy: data.energy,
      decisions: data.decisions,
    },
  };
}

/* ---------------- Datos de ejemplo ---------------- */

const isoDaysAgo = (n) => {
  const d = new Date(); d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};
const isoDaysAhead = (n) => isoDaysAgo(-n);

export function exampleState() {
  const v = (name, importance, coherence, note = '') => ({ id: uid(), name, importance, coherence, note });
  const e = (activity, delta, daysAgo, category) => ({ id: uid(), activity, delta, date: isoDaysAgo(daysAgo), category, note: '' });

  const optA = { id: uid(), name: 'Quedarme y renegociar' };
  const optB = { id: uid(), name: 'Cambiar de trabajo' };
  const optC = { id: uid(), name: 'Probar 3 meses y revisar' };
  const c1 = { id: uid(), name: 'Ingresos', weight: 8 };
  const c2 = { id: uid(), name: 'Tiempo con la familia', weight: 9 };
  const c3 = { id: uid(), name: 'Aprendizaje', weight: 6 };
  const c4 = { id: uid(), name: 'Tranquilidad', weight: 7 };

  const optD = { id: uid(), name: 'Comprar usado' };
  const optE = { id: uid(), name: 'Seguir sin coche' };
  const c5 = { id: uid(), name: 'Coste total', weight: 9 };
  const c6 = { id: uid(), name: 'Comodidad', weight: 6 };
  const c7 = { id: uid(), name: 'Preocupaciones', weight: 5 };

  return {
    version: 1,
    isExample: true,
    values: [
      v('Familia', 10, 6, 'Ejemplo: quiero estar más presente entre semana.'),
      v('Salud', 9, 5, 'Ejemplo: duermo poco cuando hay turnos largos.'),
      v('Aprendizaje', 8, 7),
      v('Estabilidad', 8, 8),
      v('Tiempo libre', 7, 4),
      v('Honestidad', 9, 9),
    ],
    energy: [
      e('Caminar sin el teléfono', 4, 1, 'Cuerpo'),
      e('Reuniones sin agenda', -3, 1, 'Trabajo'),
      e('Cocinar en casa', 3, 2, 'Casa'),
      e('Redes antes de dormir', -4, 2, 'Pantallas'),
      e('Estudiar algo nuevo', 4, 3, 'Mente'),
      e('Tráfico y prisas', -3, 4, 'Calle'),
      e('Charla larga con un amigo', 5, 5, 'Vínculos'),
      e('Reuniones sin agenda', -2, 6, 'Trabajo'),
      e('Caminar sin el teléfono', 3, 7, 'Cuerpo'),
      e('Redes antes de dormir', -3, 8, 'Pantallas'),
    ],
    decisions: [
      {
        id: uid(),
        title: 'Ejemplo: ¿cambio de trabajo este año?',
        context: 'Ejemplo ficticio para ver cómo funciona la matriz. Borralo cuando quieras.',
        created: isoDaysAgo(6),
        reviewDate: isoDaysAhead(60),
        options: [optA, optB, optC],
        criteria: [c1, c2, c3, c4],
        scores: {
          [optA.id]: { [c1.id]: 7, [c2.id]: 5, [c3.id]: 4, [c4.id]: 8 },
          [optB.id]: { [c1.id]: 8, [c2.id]: 7, [c3.id]: 9, [c4.id]: 4 },
          [optC.id]: { [c1.id]: 7, [c2.id]: 6, [c3.id]: 7, [c4.id]: 6 },
        },
        premortem: 'Ejemplo: salió mal porque el nuevo horario era peor de lo prometido y no lo dejé por escrito.',
        t10: {
          m10: 'Ejemplo: en 10 minutos me da vértigo.',
          m10mo: 'Ejemplo: en 10 meses, si aprendí algo nuevo, habrá valido la pena.',
          y10: 'Ejemplo: en 10 años esto será una anécdota, elija lo que elija.',
        },
        biases: { miedo: true, 'coste-hundido': true },
        chosen: '',
        expectation: '',
        confidence: '',
        outcome: '',
        outcomeRating: '',
        lessons: '',
      },
      {
        id: uid(),
        title: 'Ejemplo: coche usado o seguir sin coche',
        context: 'Ejemplo ficticio ya decidido y revisado, para ver el diario.',
        created: isoDaysAgo(120),
        reviewDate: isoDaysAgo(10),
        options: [optD, optE],
        criteria: [c5, c6, c7],
        scores: {
          [optD.id]: { [c5.id]: 4, [c6.id]: 9, [c7.id]: 5 },
          [optE.id]: { [c5.id]: 9, [c6.id]: 4, [c7.id]: 8 },
        },
        premortem: 'Ejemplo: salió mal porque las reparaciones se comieron el ahorro.',
        t10: { m10: '', m10mo: 'Ejemplo: en 10 meses quiero no pensar en el transporte.', y10: '' },
        biases: { optimismo: true },
        chosen: optD.id,
        expectation: 'Ejemplo: espero gastar menos de lo que gastaba en taxis y ganar fines de semana.',
        confidence: 70,
        outcome: 'Ejemplo: gasté algo más en reparaciones, pero los fines de semana cambiaron.',
        outcomeRating: 'igual',
        lessons: 'Ejemplo: pedir presupuesto de mantenimiento antes de comprar, no después.',
      },
    ],
  };
}

export const round1 = (n) => Math.round(n * 10) / 10;
export const round2 = (n) => Math.round(n * 100) / 100;
