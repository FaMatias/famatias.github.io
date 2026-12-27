import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  simulate, compareFrequencies, frequencyVerdict, scenarios,
  diaryStats, diaryToCSV, fmtEUR, fmtPct,
} from './lib/finance.js';

const KEY = 'gotadiaria.v1';
const DEFAULTS = {
  calc: { daily: 5, years: 10, annualReturnPct: 3, feeFixed: 0, feePct: 0, inflationPct: 2 },
  scen: { pesimista: -3, base: 2, optimista: 6 },
  checklist: {},
  quiz: {},
  diary: [],
};

function load() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return structuredClone(DEFAULTS);
    const parsed = JSON.parse(raw);
    return {
      calc: { ...DEFAULTS.calc, ...parsed.calc },
      scen: { ...DEFAULTS.scen, ...parsed.scen },
      checklist: parsed.checklist || {},
      quiz: parsed.quiz || {},
      diary: Array.isArray(parsed.diary) ? parsed.diary : [],
    };
  } catch { return structuredClone(DEFAULTS); }
}

function download(name, text, type = 'application/json') {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement('a');
  a.href = url; a.download = name; a.click();
  URL.revokeObjectURL(url);
}

const CATEGORIES = [
  { name: 'Cuenta remunerada / depósito', risk: 'Muy bajo', vol: 'Prácticamente nula', horizon: 'Corto', text: 'Dinero en el banco que paga algo de interés. Lo esperable es conservar y ganar poco; la inflación puede comerse ese poco. Revisá condiciones, límites y qué cobertura tiene la entidad.' },
  { name: 'Fondo monetario', risk: 'Bajo', vol: 'Muy baja', horizon: 'Corto', text: 'Fondo que invierte en deuda a muy corto plazo. Suele moverse poco, pero no es una cuenta: el valor puede bajar ligeramente y hay comisiones de gestión.' },
  { name: 'Bonos (renta fija)', risk: 'Bajo a medio', vol: 'Baja a media', horizon: 'Medio', text: 'Prestar dinero a Estados o empresas a cambio de intereses. Si suben los tipos de interés, el precio de los bonos que ya tenés puede caer. El emisor también puede fallar.' },
  { name: 'Fondo indexado diversificado', risk: 'Medio a alto', vol: 'Alta a corto plazo', horizon: 'Largo (años)', text: 'Cesta amplia de muchas empresas de muchos países, sin elegir ganadoras. Históricamente ha subido a largo plazo con caídas fuertes por el camino; el pasado no garantiza nada.' },
  { name: 'Acciones sueltas', risk: 'Alto', vol: 'Muy alta', horizon: 'Largo, si acaso', text: 'Apostar por empresas concretas. Una sola empresa puede caer a cero. Con importes diarios pequeños, las comisiones mínimas pesan todavía más.' },
  { name: 'Criptoactivos', risk: 'Muy alto', vol: 'Extrema', horizon: 'No hay horizonte «seguro»', text: 'Activos muy volátiles, sin flujos de caja que los respalden en muchos casos, con riesgo de plataformas, estafas y cambios regulatorios. Podés perder todo lo puesto.' },
];

const CHECKLIST = [
  { id: 'emergencia', title: 'Fondo de emergencia primero', text: 'Antes de invertir, un colchón en una cuenta accesible para imprevistos (la referencia habitual es de unos meses de gastos, cada casa es un mundo). Invertir sin colchón obliga a vender en el peor momento.' },
  { id: 'deudas', title: 'Deudas caras fuera', text: 'Si pagás intereses altos por una tarjeta o un préstamo, cancelarla suele «rentar» más y sin riesgo que cualquier inversión. Compará ese interés con cualquier supuesto de esta página.' },
  { id: 'plazo', title: 'Dinero que no necesitás pronto', text: 'Lo que vayas a necesitar en pocos años (entrada de una casa, un coche, estudios) no debería depender de que el mercado acompañe justo ese año.' },
  { id: 'comisiones', title: 'Entender comisiones de verdad', text: 'Comisión por operación, mínimos, custodia, cambio de divisa, gestión del fondo… Con 1–15 € al día, un mínimo de 1 € por operación se come entre el 7 % y el 100 % de cada gota. Probalo en el comparador.' },
  { id: 'impuestos', title: 'Impuestos en España, en general', text: 'En España las ganancias patrimoniales y los rendimientos del capital tributan, y hay que declararlos; las normas y tipos cambian con el tiempo, así que no pongo cifras que caduquen. Antes de operar, mirá la información oficial vigente (Agencia Tributaria) o preguntá a un profesional.' },
  { id: 'producto', title: 'Entender qué comprás', text: 'Si no podés explicar en dos frases de dónde sale la ganancia y cómo podrías perder, todavía no es el momento de poner dinero ahí.' },
];

const QUIZ = [
  { id: 'caida', q: 'Si lo que pusiste cae un 20 % en unos meses, ¿qué harías?', opts: [['Vendería todo, no duermo tranquilo', 0], ['Me preocuparía, pero aguantaría', 1], ['Seguiría aportando igual', 2]] },
  { id: 'plazo', q: '¿Cuándo podrías necesitar este dinero?', opts: [['En menos de 2 años', 0], ['En 2–5 años', 1], ['En más de 5 años, o no lo sé pero no es para ya', 2]] },
  { id: 'colchon', q: '¿Tenés colchón para imprevistos aparte de esto?', opts: [['No, esto sería mi colchón', 0], ['Algo tengo', 1], ['Sí, separado y suficiente para mi casa', 2]] },
  { id: 'experiencia', q: '¿Cuánto entendés de lo que comprarías?', opts: [['Nada, me fiaría de lo que me digan', 0], ['Lo básico: riesgo, comisiones, plazos', 1], ['Lo entiendo y sé cómo puedo perder', 2]] },
  { id: 'perdida', q: 'Perder para siempre una parte de lo aportado sería…', opts: [['Inaceptable', 0], ['Doloroso pero asumible', 1], ['Parte del juego si el horizonte es largo', 2]] },
];

function quizResult(answers) {
  const vals = QUIZ.map((q) => answers[q.id]).filter((v) => v !== undefined);
  if (vals.length < QUIZ.length) return null;
  const score = vals.reduce((a, b) => a + b, 0);
  if (score <= 3) return { title: 'Tu perfil suena conservador', text: 'Con estas respuestas, la volatilidad te pasaría factura en sueño antes que en euros. Educativamente: colchón, deudas caras y productos muy estables suelen ir antes que cualquier cosa que se mueva mucho. Esto no es una recomendación de cartera.' };
  if (score <= 7) return { title: 'Tu perfil suena intermedio', text: 'Podrías convivir con subidas y bajadas moderadas si el plazo acompaña. Educativamente: la diversificación y las comisiones bajas pesan más que acertar el momento. Esto no es una recomendación de cartera.' };
  return { title: 'Tu perfil suena tolerante al riesgo', text: 'Declarás aguantar caídas fuertes y plazos largos. Ojo: decirlo en un cuestionario y vivirlo con dinero real son cosas distintas. Educativamente: ni la tolerancia alta convierte una mala comisión o una apuesta concentrada en buena idea. Esto no es una recomendación de cartera.' };
}

function Chart({ yearly }) {
  const w = 720, h = 280, pad = 44;
  const maxY = Math.max(1, ...yearly.map((p) => Math.max(p.value, p.contributed))) * 1.08;
  const maxX = Math.max(1, yearly[yearly.length - 1].year);
  const x = (yr) => pad + (yr / maxX) * (w - pad * 1.4);
  const y = (v) => h - 34 - (v / maxY) * (h - 70);
  const line = (key) => yearly.map((p) => `${x(p.year).toFixed(1)},${y(Math.max(0, p[key])).toFixed(1)}`).join(' ');
  const area = `${pad},${y(0)} ${line('value')} ${x(maxX)},${y(0)}`;
  return (
    <svg class="chart" viewBox={`0 0 ${w} ${h}`} role="img"
      aria-label={`Gráfico de evolución: aportado frente a valor bajo el supuesto elegido, durante ${maxX} años.`}>
      {[0, 0.25, 0.5, 0.75, 1].map((f) => (
        <g key={f}>
          <line x1={pad} x2={w - pad * 0.4} y1={y(maxY * f / 1.08)} y2={y(maxY * f / 1.08)} class="grid" />
          <text x={pad - 6} y={y(maxY * f / 1.08) + 4} text-anchor="end" class="axis">{fmtEUR(maxY * f / 1.08)}</text>
        </g>
      ))}
      <polygon points={area} class="area" />
      <polyline points={line('contributed')} class="line-contributed" />
      <polyline points={line('value')} class="line-value" />
      <text x={pad} y={h - 8} class="axis">Año 0</text>
      <text x={x(maxX)} y={h - 8} text-anchor="end" class="axis">Año {maxX}</text>
    </svg>
  );
}

function NumberField({ label, hint, value, onChange, min, max, step = 1, suffix }) {
  return (
    <label class="field">
      <span>{label}{suffix ? ` (${suffix})` : ''}</span>
      <input type="number" value={value} min={min} max={max} step={step}
        onInput={(e) => onChange(e.currentTarget.value === '' ? 0 : Number(e.currentTarget.value))} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

export function App() {
  const [state, setState] = useState(load);
  const [entry, setEntry] = useState({ date: new Date().toISOString().slice(0, 10), amount: 5, note: '' });
  const [notice, setNotice] = useState('');
  const fileRef = useRef(null);

  useEffect(() => { localStorage.setItem(KEY, JSON.stringify(state)); }, [state]);
  const set = (patch) => setState((s) => ({ ...s, ...patch }));
  const setCalc = (k, v) => setState((s) => ({ ...s, calc: { ...s.calc, [k]: v } }));

  const calc = state.calc;
  const result = useMemo(() => simulate(calc), [calc]);
  const freqRows = useMemo(() => compareFrequencies(calc), [calc]);
  const scenRows = useMemo(() => scenarios(calc, state.scen), [calc, state.scen]);
  const stats = useMemo(() => diaryStats(state.diary), [state.diary]);
  const quiz = quizResult(state.quiz);
  const checkedCount = CHECKLIST.filter((c) => state.checklist[c.id]).length;
  const fill = Math.min(100, (calc.daily / 15) * 100);

  const exportAll = () => download('gotadiaria-datos.json', JSON.stringify({ app: 'GotaDiaria', version: 1, ...state }, null, 2));
  const importAll = async (file) => {
    try {
      const parsed = JSON.parse(await file.text());
      if (!parsed || typeof parsed !== 'object' || !parsed.calc) throw new Error('formato');
      setState({
        calc: { ...DEFAULTS.calc, ...parsed.calc },
        scen: { ...DEFAULTS.scen, ...parsed.scen },
        checklist: parsed.checklist || {}, quiz: parsed.quiz || {},
        diary: Array.isArray(parsed.diary) ? parsed.diary : [],
      });
      setNotice('Datos importados. Quedan guardados solo en este navegador.');
    } catch { setNotice('Ese archivo no parece una exportación de GotaDiaria. No toqué nada.'); }
  };
  const deleteAll = () => {
    if (!confirm('¿Borrar todo lo de GotaDiaria en este navegador (calculadora, checklist, cuestionario y diario)?')) return;
    if (!confirm('Última confirmación: no hay copia en ningún servidor, así que no se puede recuperar. ¿Borrar?')) return;
    localStorage.removeItem(KEY);
    setState(structuredClone(DEFAULTS));
    setNotice('Todo borrado de este navegador.');
  };
  const loadExample = () => {
    const today = new Date();
    const iso = (offset) => { const d = new Date(today); d.setDate(d.getDate() - offset); return d.toISOString().slice(0, 10); };
    set({ diary: [
      { date: iso(2), amount: 5, note: 'Ejemplo: gota del lunes' },
      { date: iso(1), amount: 5, note: 'Ejemplo: otra gota' },
      { date: iso(0), amount: 3, note: 'Ejemplo: hoy menos, pero gota' },
    ] });
    setNotice('Ejemplo cargado. Borralo cuando quieras con «Borrar todo» o entrada por entrada.');
  };

  return (
    <div class="page">
      <header class="masthead">
        <div class="mast-top">
          <span class="kicker">Educación financiera · Sin productos · Sin humo</span>
          <a href="https://famatias.github.io/">← Volver a mi página</a>
        </div>
        <div class="hero">
          <div>
            <h1>Gota<em>Diaria</em></h1>
            <p class="lede">¿Qué pasa de verdad si apartás entre <strong>1 y 15 € por día</strong>? Una calculadora honesta para verlo con números, comisiones e inflación incluidos — y para descubrir cuándo agrupar semanal o mensual sale mejor que operar a diario.</p>
          </div>
          <div class="glass-wrap" aria-hidden="true">
            <div class="drop">💧</div>
            <div class="glass"><div class="water" style={{ height: `${fill}%` }} /></div>
            <p>{fmtEUR(calc.daily)} / día</p>
          </div>
        </div>
        <p class="disclaimer" role="note">
          <strong>Esto no es asesoramiento financiero.</strong> No recomiendo ningún activo, fondo, acción, cripto ni broker concreto, no hay «la mejor apuesta de hoy» y nadie puede prometerte rentabilidad. Todo resultado de esta página depende de supuestos que elegís vos; en la realidad podés ganar menos, nada, o perder dinero.
        </p>
      </header>

      <main>
        <section aria-labelledby="calc-h">
          <h2 id="calc-h"><span>01</span> La calculadora de la gota</h2>
          <div class="grid-2">
            <div class="card controls">
              <label class="field big">
                <span>Importe diario: <strong>{fmtEUR(calc.daily)}</strong></span>
                <input type="range" min="1" max="15" step="0.5" value={calc.daily}
                  aria-label="Importe diario en euros"
                  onInput={(e) => setCalc('daily', Number(e.currentTarget.value))} />
                <span class="range-labels"><span>1 €</span><span>15 €</span></span>
              </label>
              <div class="grid-2 tight">
                <NumberField label="Importe diario" suffix="€" value={calc.daily} min={1} max={15} step={0.5}
                  onChange={(v) => setCalc('daily', Math.min(15, Math.max(1, v)))} />
                <NumberField label="Años" value={calc.years} min={1} max={40}
                  onChange={(v) => setCalc('years', Math.min(40, Math.max(1, Math.round(v))))} />
                <NumberField label="Rentabilidad anual supuesta" suffix="%" value={calc.annualReturnPct} min={-10} max={12} step={0.5}
                  hint="Supuesto tuyo, no una previsión. Probá también con negativos."
                  onChange={(v) => setCalc('annualReturnPct', Math.min(12, Math.max(-10, v)))} />
                <NumberField label="Inflación supuesta" suffix="%" value={calc.inflationPct} min={0} max={10} step={0.1}
                  hint="Para ver el resultado en euros de hoy."
                  onChange={(v) => setCalc('inflationPct', Math.min(10, Math.max(0, v)))} />
                <NumberField label="Comisión fija por operación" suffix="€" value={calc.feeFixed} min={0} max={20} step={0.1}
                  hint="El mínimo por compra es el gran enemigo de la gota diaria."
                  onChange={(v) => setCalc('feeFixed', Math.max(0, v))} />
                <NumberField label="Comisión porcentual" suffix="%" value={calc.feePct} min={0} max={5} step={0.1}
                  onChange={(v) => setCalc('feePct', Math.max(0, v))} />
              </div>
              <p class="fineprint">Modelo: apartás {fmtEUR(calc.daily)} × 365 días al año; cada aportación entra al principio de su periodo, paga su comisión y crece con el supuesto elegido. Sin impuestos ni otros costes: en la vida real también cuentan.</p>
            </div>

            <div class="card results" aria-live="polite">
              <p class="results-warn">Bajo <em>tu</em> supuesto del {fmtPct(calc.annualReturnPct)} anual — no es una previsión ni una promesa:</p>
              <dl class="stats">
                <div><dt>Total aportado</dt><dd>{fmtEUR(result.contributed)}</dd></div>
                <div><dt>Valor final bajo ese supuesto</dt><dd>{fmtEUR(result.finalValue)}</dd></div>
                <div class={result.gain < 0 ? 'neg' : 'pos'}><dt>{result.gain < 0 ? 'Pérdida' : 'Ganancia'} frente a lo aportado</dt><dd>{fmtEUR(result.gain)}</dd></div>
                <div><dt>Coste total en comisiones</dt><dd>{fmtEUR(result.fees)} <small>({fmtPct(result.feeSharePct)} de lo aportado)</small></dd></div>
                <div><dt>En euros de hoy (inflación {fmtPct(calc.inflationPct)})</dt><dd>{fmtEUR(result.realValue)}</dd></div>
                <div><dt>Al mes, de media</dt><dd>{fmtEUR(result.annualTotal / 12)}</dd></div>
              </dl>
              {calc.feeFixed > 0 && calc.daily <= calc.feeFixed && (
                <p class="alert">Ojo: tu comisión fija ({fmtEUR(calc.feeFixed)}) se come entera cada gota de {fmtEUR(calc.daily)}. Operar así a diario no tiene sentido; mirá el comparador de frecuencia.</p>
              )}
            </div>
          </div>

          <div class="card">
            <div class="legend"><span class="sw value" /> Valor bajo tu supuesto <span class="sw contributed" /> Total aportado</div>
            <Chart yearly={result.yearly} />
            <details>
              <summary>Tabla año por año</summary>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Año</th><th>Aportado</th><th>Comisiones acumuladas</th><th>Valor (supuesto)</th></tr></thead>
                  <tbody>
                    {result.yearly.slice(1).map((r) => (
                      <tr key={r.year}><td>{r.year}</td><td>{fmtEUR(r.contributed)}</td><td>{fmtEUR(r.fees)}</td><td>{fmtEUR(r.value)}</td></tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </div>
        </section>

        <section aria-labelledby="freq-h">
          <h2 id="freq-h"><span>02</span> ¿A diario, semanal o mensual?</h2>
          <p class="intro">El mismo dinero total al año ({fmtEUR(result.annualTotal)}), agrupado de tres formas, con tu comisión de {fmtEUR(calc.feeFixed)} + {fmtPct(calc.feePct)} por operación. Invertir a diario suena disciplinado, pero si cada operación tiene un coste fijo mínimo, la gota diaria paga 365 veces lo que la mensual paga 12.</p>
          <div class="table-wrap card">
            <table>
              <thead><tr><th>Frecuencia</th><th>Operaciones/año</th><th>Importe por operación</th><th>Comisión por operación</th><th>Comisiones totales</th><th>Valor final (supuesto)</th></tr></thead>
              <tbody>
                {freqRows.map((r) => (
                  <tr key={r.frequency}>
                    <td><strong>{r.frequency}</strong></td><td>{r.opsPerYear}</td><td>{fmtEUR(r.perOp)}</td>
                    <td>{fmtEUR(r.feePerOp)}</td><td>{fmtEUR(r.fees)}</td><td>{fmtEUR(r.finalValue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p class="verdict">{frequencyVerdict(freqRows)}</p>
          <p class="fineprint">Truco mental honesto: podés <em>apartar</em> a diario en una cuenta sin coste (el hábito) y <em>operar</em> una vez al mes (la fricción). El hábito y la operación no tienen por qué ir al mismo ritmo.</p>
        </section>

        <section aria-labelledby="scen-h">
          <h2 id="scen-h"><span>03</span> Escenarios, no predicciones</h2>
          <p class="intro">Tres supuestos editables para ver el rango de resultados posibles. Ninguno es «lo que va a pasar»: la realidad puede quedar fuera del rango, también por debajo del pesimista.</p>
          <div class="grid-3">
            {scenRows.map((s) => (
              <div class={`card scen ${s.key}`} key={s.key}>
                <h3>{s.label}</h3>
                <NumberField label="Rentabilidad supuesta" suffix="%/año" value={state.scen[s.key]} min={-15} max={15} step={0.5}
                  onChange={(v) => set({ scen: { ...state.scen, [s.key]: Math.min(15, Math.max(-15, v)) } })} />
                <p class="scen-value">{fmtEUR(s.result.finalValue)}</p>
                <p class="fineprint">Aportado {fmtEUR(s.result.contributed)} · {s.result.gain < 0 ? 'pérdida' : 'ganancia'} {fmtEUR(s.result.gain)} · en euros de hoy {fmtEUR(s.result.realValue)}</p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="cat-h">
          <h2 id="cat-h"><span>04</span> Categorías genéricas, sin productos</h2>
          <p class="intro">Solo educación: qué es cada familia en términos de riesgo, volatilidad y horizonte típico. No nombro productos concretos a propósito; elegir uno es una decisión tuya, informada y, si hace falta, con asesoramiento profesional regulado.</p>
          <div class="grid-3">
            {CATEGORIES.map((c) => (
              <article class="card cat" key={c.name}>
                <h3>{c.name}</h3>
                <dl>
                  <div><dt>Riesgo</dt><dd>{c.risk}</dd></div>
                  <div><dt>Volatilidad</dt><dd>{c.vol}</dd></div>
                  <div><dt>Horizonte típico</dt><dd>{c.horizon}</dd></div>
                </dl>
                <p>{c.text}</p>
              </article>
            ))}
          </div>
        </section>

        <section aria-labelledby="antes-h">
          <h2 id="antes-h"><span>05</span> Antes de invertir: la lista incómoda</h2>
          <p class="intro">Marcá lo que ya tenés resuelto ({checkedCount} de {CHECKLIST.length}). Queda guardado solo en tu navegador.</p>
          <div class="checklist">
            {CHECKLIST.map((c) => (
              <label class={`card check ${state.checklist[c.id] ? 'done' : ''}`} key={c.id}>
                <input type="checkbox" checked={!!state.checklist[c.id]}
                  onChange={(e) => set({ checklist: { ...state.checklist, [c.id]: e.currentTarget.checked } })} />
                <span><strong>{c.title}</strong><small>{c.text}</small></span>
              </label>
            ))}
          </div>
          {checkedCount === CHECKLIST.length && (
            <p class="verdict">Lista completa. Eso no convierte ninguna inversión en segura ni en recomendada: solo significa que las bases previas están pensadas.</p>
          )}

          <h3 class="subh">Cuestionario breve de tolerancia al riesgo</h3>
          <p class="intro">Cinco preguntas, resultado educativo. No genera ninguna cartera recomendada.</p>
          <div class="quiz">
            {QUIZ.map((q, i) => (
              <fieldset class="card" key={q.id}>
                <legend>{i + 1}. {q.q}</legend>
                {q.opts.map(([label, score]) => (
                  <label class="opt" key={label}>
                    <input type="radio" name={q.id} checked={state.quiz[q.id] === score}
                      onChange={() => set({ quiz: { ...state.quiz, [q.id]: score } })} />
                    <span>{label}</span>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>
          {quiz
            ? <div class="verdict" aria-live="polite"><strong>{quiz.title}.</strong> {quiz.text}</div>
            : <p class="fineprint">Respondé las cinco para ver el resultado educativo.</p>}
        </section>

        <section aria-labelledby="diario-h">
          <h2 id="diario-h"><span>06</span> Diario local de gotas</h2>
          <p class="intro">Registrá lo que apartás de verdad. Vive solo en este navegador (localStorage): sin cuenta, sin servidor, sin rastreadores.</p>
          <div class="grid-2">
            <form class="card" onSubmit={(e) => {
              e.preventDefault();
              if (!entry.date || !(entry.amount > 0)) return;
              set({ diary: [...state.diary, { date: entry.date, amount: Number(entry.amount), note: entry.note.trim() }] });
              setEntry({ ...entry, note: '' });
            }}>
              <div class="grid-2 tight">
                <label class="field"><span>Fecha</span>
                  <input type="date" required value={entry.date} onInput={(e) => setEntry({ ...entry, date: e.currentTarget.value })} /></label>
                <label class="field"><span>Importe (€)</span>
                  <input type="number" required min="0.01" step="0.01" value={entry.amount}
                    onInput={(e) => setEntry({ ...entry, amount: Number(e.currentTarget.value) })} /></label>
              </div>
              <label class="field"><span>Nota (opcional)</span>
                <input type="text" maxLength={120} value={entry.note} placeholder="Ej.: lo que no gasté en café"
                  onInput={(e) => setEntry({ ...entry, note: e.currentTarget.value })} /></label>
              <button class="primary" type="submit">Registrar gota</button>
            </form>
            <div class="card">
              <dl class="stats">
                <div><dt>Total acumulado</dt><dd>{fmtEUR(stats.total)}</dd></div>
                <div><dt>Aportaciones</dt><dd>{stats.count}</dd></div>
                <div><dt>Racha de días</dt><dd>{stats.streak} {stats.streak === 1 ? 'día' : 'días'}</dd></div>
              </dl>
              <div class="actions">
                <button type="button" disabled={!state.diary.length}
                  onClick={() => download('gotadiaria-diario.csv', diaryToCSV(state.diary), 'text/csv')}>Exportar diario CSV</button>
                <button type="button" onClick={exportAll}>Exportar todo (JSON)</button>
                <button type="button" onClick={() => fileRef.current?.click()}>Importar JSON</button>
                <input ref={fileRef} type="file" accept="application/json" hidden aria-label="Importar datos JSON"
                  onChange={(e) => { if (e.currentTarget.files[0]) importAll(e.currentTarget.files[0]); e.currentTarget.value = ''; }} />
                <button type="button" class="danger" onClick={deleteAll}>Borrar todo</button>
              </div>
              {notice && <p class="notice" aria-live="polite">{notice}</p>}
            </div>
          </div>
          {state.diary.length === 0 ? (
            <div class="card empty">
              <p><strong>Todavía no hay gotas registradas.</strong> El vaso está vacío, y está bien: nada de datos de ejemplo disfrazados de tuyos.</p>
              <button type="button" onClick={loadExample}>Cargar un ejemplo de 3 días (borrable)</button>
            </div>
          ) : (
            <div class="table-wrap card">
              <table>
                <thead><tr><th>Fecha</th><th>Importe</th><th>Nota</th><th><span class="sr">Acciones</span></th></tr></thead>
                <tbody>
                  {[...stats.sorted].reverse().map((e, i) => (
                    <tr key={`${e.date}-${i}`}>
                      <td>{e.date}</td><td>{fmtEUR(e.amount)}</td><td>{e.note || '—'}</td>
                      <td><button type="button" class="ghost" aria-label={`Borrar aportación del ${e.date}`}
                        onClick={() => set({ diary: state.diary.filter((d) => d !== e) })}>Borrar</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>

      <footer>
        <p><strong>Recordatorio final:</strong> GotaDiaria es una herramienta educativa hecha por una persona, no asesoramiento financiero. No recomienda productos ni promete rentabilidad. Si una decisión de dinero te quita el sueño, hablá con un profesional regulado antes de mover un euro.</p>
        <p>Privacidad: sin cuenta, sin servidor, sin rastreadores, sin datos de mercado en vivo. Todo queda en tu navegador; exportá tu JSON si querés copia. · <a href="https://famatias.github.io/">famatias.github.io</a></p>
      </footer>
    </div>
  );
}
