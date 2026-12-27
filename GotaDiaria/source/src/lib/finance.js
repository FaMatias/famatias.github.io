// Lógica financiera pura de GotaDiaria. Sin DOM, sin red, testeable.
//
// Modelo (documentado también en la interfaz):
// - Se aparta el mismo dinero total al año en todas las frecuencias:
//   totalAnual = importeDiario * 365.
// - Operaciones por año: diaria 365, semanal 52, mensual 12.
//   Cada operación aporta totalAnual / operacionesPorAño.
// - La comisión de cada operación (fija en € + % sobre la aportación)
//   se descuenta de esa aportación antes de invertirla.
// - La aportación neta entra al principio de cada periodo y crece
//   durante ese periodo con el factor (1 + r)^(1/operacionesPorAño),
//   donde r es la rentabilidad anual HIPOTÉTICA que elige la persona.
//   No es una previsión: con r negativa el saldo cae, como debe ser.
// - El valor "en euros de hoy" descuenta la inflación supuesta:
//   valorReal = valorFinal / (1 + inflación)^años.

export const OPS_PER_YEAR = { diaria: 365, semanal: 52, mensual: 12 };

const clamp = (v, min, max) => Math.min(max, Math.max(min, Number(v) || 0));

export function simulate({
  daily = 5,
  years = 10,
  annualReturnPct = 0,
  feeFixed = 0,
  feePct = 0,
  inflationPct = 0,
  frequency = 'diaria',
} = {}) {
  const d = clamp(daily, 0, 1000);
  const y = Math.round(clamp(years, 0, 60));
  const r = clamp(annualReturnPct, -90, 100) / 100;
  const infl = clamp(inflationPct, -20, 50) / 100;
  const fixed = Math.max(0, Number(feeFixed) || 0);
  const pct = Math.max(0, Number(feePct) || 0) / 100;
  const ops = OPS_PER_YEAR[frequency] ?? 365;

  const annualTotal = d * 365;
  const perOp = ops > 0 ? annualTotal / ops : 0;
  const feePerOp = fixed + perOp * pct;
  const netPerOp = perOp - feePerOp;
  // Factor de crecimiento de un periodo; r > -1 siempre por el clamp.
  const periodFactor = Math.pow(1 + r, 1 / ops);

  let balance = 0;
  let contributed = 0;
  let fees = 0;
  const yearly = [{ year: 0, contributed: 0, fees: 0, value: 0 }];

  for (let year = 1; year <= y; year++) {
    for (let op = 0; op < ops; op++) {
      balance = (balance + netPerOp) * periodFactor;
      contributed += perOp;
      fees += feePerOp;
    }
    yearly.push({ year, contributed, fees, value: balance });
  }

  const gain = balance - contributed;
  const realValue = balance / Math.pow(1 + infl, y);
  return {
    frequency,
    opsPerYear: ops,
    totalOps: ops * y,
    perOp,
    feePerOp,
    annualTotal,
    contributed,
    fees,
    finalValue: balance,
    gain,
    realValue,
    // Qué parte de lo aportado se fue en comisiones (0 si no aportaste).
    feeSharePct: contributed > 0 ? (fees / contributed) * 100 : 0,
    yearly,
  };
}

export function compareFrequencies(params = {}) {
  return ['diaria', 'semanal', 'mensual'].map((frequency) =>
    simulate({ ...params, frequency }),
  );
}

// Conclusión honesta y automática: sale de los números, no de una opinión.
export function frequencyVerdict(rows) {
  if (!rows?.length) return '';
  const [daily, , monthly] = rows;
  const feeDiff = daily.fees - monthly.fees;
  const valueDiff = monthly.finalValue - daily.finalValue;
  if (daily.feePerOp <= 0) {
    return 'Con comisión cero, la frecuencia casi no cambia el resultado: la diferencia es solo cuándo entra el dinero. El problema aparece cuando cada operación cuesta algo fijo.';
  }
  if (feeDiff < 1) {
    return `Con estos números, operar a diario cuesta ${fmtEUR(feeDiff)} más en comisiones que hacerlo una vez al mes en todo el periodo. Poco, pero es dinero que no trabaja para vos.`;
  }
  return `Operar a diario te cuesta ${fmtEUR(feeDiff)} más en comisiones que agrupar el mismo dinero una vez al mes, y el saldo final queda ${fmtEUR(Math.abs(valueDiff))} ${valueDiff >= 0 ? 'por debajo' : 'por encima'} del mensual bajo este supuesto. Agrupar semanal o mensual suele salir igual o mejor, con mucha menos fricción.`;
}

export function scenarios(params = {}, returns = {}) {
  return [
    { key: 'pesimista', label: 'Pesimista', returnPct: returns.pesimista ?? -3 },
    { key: 'base', label: 'Base', returnPct: returns.base ?? 2 },
    { key: 'optimista', label: 'Optimista', returnPct: returns.optimista ?? 6 },
  ].map((s) => ({
    ...s,
    result: simulate({ ...params, annualReturnPct: s.returnPct }),
  }));
}

// --- Diario de aportaciones ---
export function diaryStats(entries = [], today = new Date()) {
  const sorted = [...entries]
    .filter((e) => e && e.date && Number.isFinite(Number(e.amount)))
    .sort((a, b) => a.date.localeCompare(b.date));
  const total = sorted.reduce((sum, e) => sum + Number(e.amount), 0);
  // Racha: días consecutivos con al menos una aportación, contando
  // hacia atrás desde hoy (o desde ayer, para no castigar el día en curso).
  const days = new Set(sorted.map((e) => e.date));
  const iso = (dt) => dt.toISOString().slice(0, 10);
  let streak = 0;
  const cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
  if (!days.has(iso(cursor))) cursor.setUTCDate(cursor.getUTCDate() - 1);
  while (days.has(iso(cursor))) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }
  return { total, count: sorted.length, streak, sorted };
}

export function diaryToCSV(entries = []) {
  const esc = (v) => `"${String(v ?? '').replaceAll('"', '""')}"`;
  const lines = ['fecha,importe_eur,nota'];
  for (const e of [...entries].sort((a, b) => a.date.localeCompare(b.date))) {
    lines.push(`${e.date},${Number(e.amount).toFixed(2)},${esc(e.note)}`);
  }
  return lines.join('\n') + '\n';
}

export const fmtEUR = (v) =>
  new Intl.NumberFormat('es-ES', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: Math.abs(v) < 100 ? 2 : 0,
  }).format(Number(v) || 0);

export const fmtPct = (v, digits = 1) =>
  `${(Number(v) || 0).toLocaleString('es-ES', { minimumFractionDigits: digits, maximumFractionDigits: digits })} %`;
