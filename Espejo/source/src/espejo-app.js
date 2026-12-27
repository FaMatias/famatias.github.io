import { LitElement, html, css, nothing } from 'lit';
import {
  VALUES_CATALOG, BIASES, uid, clamp, emptyState, exampleState, validateImport,
  valueGap, valuesSummary, energyBalance, energyByActivity,
  weightedScores, decisionVerdict, sensitivity, decisionStats,
} from './logic.js';

const STORAGE_KEY = 'espejo-v1';
const TABS = [
  ['inicio', 'Inicio'], ['valores', 'Valores'], ['energia', 'Energía'],
  ['decisiones', 'Decisiones'], ['patrones', 'Patrones'], ['datos', 'Tus datos'],
];

function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return emptyState();
    const parsed = validateImport(JSON.parse(raw));
    return parsed.ok ? parsed.state : emptyState();
  } catch { return emptyState(); }
}

export class EspejoApp extends LitElement {
  static properties = {
    tab: { state: true },
    state: { state: true },
    selectedDecisionId: { state: true },
    message: { state: true },
    energyDelta: { state: true },
  };

  static styles = css`
    :host {
      --paper: #f4ead9; --paper-2: #efe1c9; --ink: #2c2118; --ink-soft: #5d4c3a;
      --terra: #b4552d; --terra-dark: #8f3f1f; --sage: #5f7355; --gold: #c08a2d;
      --line: #d8c6a6; --mirror: linear-gradient(160deg, #fdf8ee 0%, #f0e2c8 45%, #e6d3ae 70%, #f7eeda 100%);
      display: block; min-height: 100vh; background:
        radial-gradient(900px 500px at 85% -10%, #e9d5b0 0%, transparent 60%),
        radial-gradient(700px 500px at -10% 30%, #e7dcc0 0%, transparent 55%),
        var(--paper);
      color: var(--ink);
      font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", Roboto, sans-serif;
      line-height: 1.55;
    }
    * { box-sizing: border-box; }
    h1, h2, h3, .serif { font-family: Georgia, "Iowan Old Style", "Times New Roman", serif; font-weight: 600; }
    button, input, select, textarea { font: inherit; color: inherit; }
    :focus-visible { outline: 3px solid var(--terra); outline-offset: 2px; border-radius: 4px; }

    .layout { display: grid; grid-template-columns: 240px 1fr; max-width: 1240px; margin: 0 auto; min-height: 100vh; }
    aside {
      padding: 2rem 1.4rem; border-right: 1px solid var(--line);
      position: sticky; top: 0; height: 100vh; display: flex; flex-direction: column; gap: 1.6rem;
    }
    .brand { text-align: center; }
    .arch {
      width: 92px; height: 132px; margin: 0 auto .7rem; border: 3px solid var(--terra-dark);
      border-radius: 999px 999px 10px 10px; background: var(--mirror);
      position: relative; overflow: hidden;
    }
    .arch::after {
      content: ""; position: absolute; inset: 0;
      background: linear-gradient(115deg, transparent 30%, rgba(255,255,255,.75) 45%, transparent 60%);
    }
    .arch span {
      position: absolute; inset: auto 0 14px; font-family: Georgia, serif;
      font-size: 1.5rem; color: var(--terra-dark); z-index: 1;
    }
    .brand h1 { margin: 0; font-size: 2rem; letter-spacing: .04em; }
    .brand p { margin: .2rem 0 0; color: var(--ink-soft); font-style: italic; font-family: Georgia, serif; }
    nav { display: flex; flex-direction: column; gap: .25rem; }
    nav button {
      text-align: left; background: none; border: 0; border-left: 3px solid transparent;
      padding: .55rem .8rem; cursor: pointer; font-size: 1.02rem; color: var(--ink-soft);
    }
    nav button:hover { color: var(--ink); }
    nav button[aria-current="page"] { border-left-color: var(--terra); color: var(--ink); font-weight: 700; background: rgba(180,85,45,.08); }
    .aside-note { margin-top: auto; font-size: .82rem; color: var(--ink-soft); border-top: 1px solid var(--line); padding-top: .9rem; }

    main { padding: 2.4rem clamp(1.1rem, 4vw, 3.4rem) 4rem; min-width: 0; }
    .kicker { text-transform: uppercase; letter-spacing: .22em; font-size: .72rem; color: var(--terra-dark); font-weight: 700; }
    h2.page { font-size: clamp(2rem, 5vw, 3.2rem); line-height: 1.08; margin: .3rem 0 .6rem; }
    .lede { font-size: 1.12rem; color: var(--ink-soft); max-width: 62ch; }
    .reflect { transform: scaleY(-1); opacity: .16; pointer-events: none; user-select: none; margin-top: -.4rem; }
    section.block { margin-top: 2.6rem; }
    section.block > h3 { font-size: 1.45rem; margin: 0 0 .4rem; }
    .hint { color: var(--ink-soft); max-width: 68ch; }
    .rule { border: 0; border-top: 1px solid var(--line); margin: 2.4rem 0; }

    .btn {
      display: inline-block; background: var(--terra); color: #fff8ee; border: 1px solid var(--terra-dark);
      padding: .6rem 1.15rem; border-radius: 999px; cursor: pointer; font-weight: 650;
    }
    .btn:hover { background: var(--terra-dark); }
    .btn.ghost { background: transparent; color: var(--terra-dark); }
    .btn.ghost:hover { background: rgba(180,85,45,.1); }
    .btn.small { padding: .3rem .8rem; font-size: .9rem; }
    .btn.danger { background: transparent; color: #93321f; border-color: #93321f; }
    .btn.danger:hover { background: rgba(147,50,31,.1); }
    .row { display: flex; gap: .7rem; flex-wrap: wrap; align-items: center; }
    .message { background: #eef0e2; border: 1px solid var(--sage); border-radius: 10px; padding: .7rem 1rem; margin: 1rem 0; }

    .notice {
      border-left: 4px solid var(--gold); background: rgba(192,138,45,.1);
      padding: .9rem 1.1rem; max-width: 72ch; margin: 1.4rem 0;
    }
    .empty {
      border: 1.5px dashed var(--line); border-radius: 18px; padding: 2rem 1.6rem;
      text-align: center; color: var(--ink-soft); max-width: 640px; margin: 1.6rem auto;
      background: rgba(255,251,242,.5);
    }
    .empty .serif { font-size: 1.35rem; color: var(--ink); display: block; margin-bottom: .4rem; }

    .stats { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 0; border-top: 2px solid var(--ink); margin: 1.6rem 0; }
    .stat { padding: 1rem 1.1rem 1rem 0; border-bottom: 1px solid var(--line); }
    .stat b { display: block; font-family: Georgia, serif; font-size: 2.3rem; line-height: 1; font-weight: 600; }
    .stat span { color: var(--ink-soft); font-size: .9rem; }

    label { display: block; font-weight: 650; margin: .9rem 0 .3rem; }
    label small { font-weight: 400; color: var(--ink-soft); display: block; }
    input[type="text"], input[type="date"], input[type="number"], select, textarea {
      width: 100%; padding: .55rem .7rem; border: 1px solid var(--line); border-radius: 8px;
      background: #fffbf2;
    }
    textarea { min-height: 4.2rem; resize: vertical; }
    input[type="range"] { width: 100%; accent-color: var(--terra); }
    .grid2 { display: grid; grid-template-columns: 1fr 1fr; gap: 1.2rem; }
    .grid3 { display: grid; grid-template-columns: repeat(3, 1fr); gap: 1.2rem; }

    .chips { display: flex; flex-wrap: wrap; gap: .45rem; margin: 1rem 0; }
    .chip {
      border: 1px solid var(--line); background: #fffbf2; border-radius: 999px;
      padding: .35rem .85rem; cursor: pointer;
    }
    .chip[aria-pressed="true"] { background: var(--terra); color: #fff8ee; border-color: var(--terra-dark); font-weight: 650; }

    .value-row { display: grid; grid-template-columns: 34px 1fr; gap: .9rem; padding: 1.1rem 0; border-bottom: 1px solid var(--line); }
    .value-row .rank { font-family: Georgia, serif; font-size: 1.6rem; color: var(--terra); text-align: center; }
    .value-head { display: flex; justify-content: space-between; gap: 1rem; align-items: baseline; flex-wrap: wrap; }
    .value-head h4 { margin: 0; font-family: Georgia, serif; font-size: 1.25rem; }
    .gap-tag { font-weight: 700; }
    .gap-tag.bad { color: var(--terra-dark); } .gap-tag.ok { color: var(--sage); }
    .sliders { display: grid; grid-template-columns: 1fr 1fr; gap: 1.4rem; }
    .sliders output { font-weight: 700; }
    .bar-track { height: 10px; background: var(--paper-2); border-radius: 999px; overflow: hidden; margin: .45rem 0; }
    .bar-fill { height: 100%; background: linear-gradient(90deg, var(--gold), var(--terra)); border-radius: 999px; }
    .bar-fill.sage { background: var(--sage); }
    .icon-btn { background: none; border: 1px solid var(--line); border-radius: 8px; cursor: pointer; padding: .15rem .55rem; }
    .icon-btn:hover { border-color: var(--terra); }

    table { width: 100%; border-collapse: collapse; margin: 1rem 0; }
    th, td { padding: .55rem .6rem; border-bottom: 1px solid var(--line); text-align: left; vertical-align: middle; }
    th { font-size: .85rem; text-transform: uppercase; letter-spacing: .08em; color: var(--ink-soft); }
    td input[type="number"] { width: 4.6rem; }
    .scroll-x { overflow-x: auto; }

    .decision-list { list-style: none; padding: 0; margin: 1rem 0; }
    .decision-list li { border-bottom: 1px solid var(--line); }
    .decision-list button {
      width: 100%; text-align: left; background: none; border: 0; cursor: pointer;
      padding: .9rem .4rem; display: flex; justify-content: space-between; gap: 1rem; align-items: baseline;
    }
    .decision-list button:hover { background: rgba(180,85,45,.06); }
    .decision-list .t { font-family: Georgia, serif; font-size: 1.15rem; }
    .pill { font-size: .78rem; font-weight: 700; border: 1px solid var(--line); border-radius: 999px; padding: .12rem .6rem; white-space: nowrap; }
    .pill.open { color: var(--terra-dark); border-color: var(--terra); }
    .pill.done { color: var(--sage); border-color: var(--sage); }

    .verdict {
      background: var(--mirror); border: 1px solid var(--line);
      border-radius: 130px 130px 16px 16px; padding: 2.6rem clamp(1.2rem, 5vw, 3rem) 1.8rem;
      text-align: center; margin: 1.8rem 0;
    }
    .verdict .winner { font-family: Georgia, serif; font-size: clamp(1.6rem, 4vw, 2.4rem); margin: .2rem 0; }
    .rank-row { display: grid; grid-template-columns: minmax(120px, 1fr) 2fr 3.4rem; gap: .9rem; align-items: center; padding: .35rem 0; }
    .rank-row .score { font-family: Georgia, serif; font-size: 1.25rem; text-align: right; }

    .bias { display: flex; gap: .7rem; padding: .65rem 0; border-bottom: 1px solid var(--line); align-items: flex-start; }
    .bias input { width: 1.15rem; height: 1.15rem; margin-top: .25rem; accent-color: var(--terra); flex: none; }
    .bias label { margin: 0; }
    .energy-pos { color: var(--sage); font-weight: 700; }
    .energy-neg { color: var(--terra-dark); font-weight: 700; }
    .diverging { display: grid; grid-template-columns: minmax(130px,1fr) 2fr 3rem; gap: .9rem; align-items: center; padding: .3rem 0; }
    .diverging .track { position: relative; height: 14px; background: var(--paper-2); border-radius: 999px; }
    .diverging .track::before { content: ""; position: absolute; left: 50%; top: -3px; bottom: -3px; width: 1px; background: var(--ink-soft); }
    .diverging .fill { position: absolute; top: 0; height: 100%; border-radius: 999px; }

    footer { margin-top: 4rem; border-top: 1px solid var(--line); padding-top: 1.2rem; color: var(--ink-soft); font-size: .92rem; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }

    @media (max-width: 820px) {
      .layout { grid-template-columns: 1fr; }
      aside { position: static; height: auto; border-right: 0; border-bottom: 1px solid var(--line); padding: 1.2rem 1rem .8rem; gap: .8rem; }
      .arch { width: 54px; height: 76px; }
      .arch span { font-size: 1rem; bottom: 8px; }
      .brand h1 { font-size: 1.5rem; }
      nav { flex-direction: row; flex-wrap: wrap; }
      nav button { border-left: 0; border-bottom: 3px solid transparent; padding: .4rem .6rem; }
      nav button[aria-current="page"] { border-bottom-color: var(--terra); }
      .aside-note { display: none; }
      .grid2, .grid3, .sliders { grid-template-columns: 1fr; }
      main { padding-top: 1.4rem; }
    }
  `;

  constructor() {
    super();
    this.tab = 'inicio';
    this.state = loadState();
    this.selectedDecisionId = null;
    this.message = '';
    this.energyDelta = 3;
  }

  save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(this.state)); } catch { /* almacenamiento lleno: la sesión sigue */ }
  }
  mutate(fn) { fn(this.state); this.state = { ...this.state }; this.save(); this.requestUpdate(); }
  say(msg) { this.message = msg; }
  go(tab) { this.tab = tab; this.message = ''; window.scrollTo({ top: 0 }); }
  field(id) { return this.shadowRoot.getElementById(id)?.value?.trim() ?? ''; }

  get hasData() { return this.state.values.length || this.state.energy.length || this.state.decisions.length; }
  get selectedDecision() { return this.state.decisions.find((d) => d.id === this.selectedDecisionId) || null; }

  loadExample() {
    if (this.hasData && !confirm('Esto reemplaza tus datos actuales por los de ejemplo. ¿Seguís?')) return;
    this.state = exampleState(); this.save(); this.selectedDecisionId = null;
    this.say('Datos de ejemplo cargados. Son ficticios: explorá tranquilo y borralos desde «Tus datos» cuando quieras.');
    this.requestUpdate();
  }
  clearAll() {
    if (!confirm('¿Borrar TODOS tus datos de Espejo en este navegador? No hay copia en ningún servidor.')) return;
    if (!confirm('Última confirmación: se borran valores, energía y decisiones. ¿Borrar?')) return;
    this.state = emptyState(); this.save(); this.selectedDecisionId = null;
    this.say('Todo borrado. El espejo quedó en blanco.');
    this.requestUpdate();
  }
  exportJson() {
    const blob = new Blob([JSON.stringify(this.state, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `espejo-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    this.say('Copia exportada. Guardala donde quieras: es tu único respaldo.');
  }
  async importJson(ev) {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const result = validateImport(JSON.parse(await file.text()));
      if (!result.ok) { this.say(`No se pudo importar: ${result.error}`); return; }
      if (this.hasData && !confirm('Importar reemplaza tus datos actuales. ¿Seguís?')) return;
      this.state = result.state; this.save(); this.selectedDecisionId = null;
      this.say('Datos importados correctamente.');
      this.requestUpdate();
    } catch { this.say('No se pudo importar: el archivo no es un JSON válido.'); }
  }

  /* ---------- Inicio ---------- */
  renderHome() {
    const vs = valuesSummary(this.state.values);
    const stats = decisionStats(this.state.decisions);
    const week = energyBalance(this.state.energy, { sinceDays: 7 });
    return html`
      <p class="kicker">Autoconocimiento y decisión</p>
      <h2 class="page">Mirate antes<br>de decidir.</h2>
      <p class="lede">Espejo junta tres cosas que solemos mirar por separado: qué valores decís
      que te importan, qué actividades te dan o te quitan energía, y cómo decidís cuando la
      decisión es importante. Sin cuenta y sin servidor: todo queda en este navegador.</p>

      <div class="notice" role="note">
        <strong>Esto no es terapia ni un diagnóstico psicológico.</strong> Es una herramienta de
        reflexión personal. No interpreta tu mente ni te dice quién sos: solo ordena lo que vos
        mismo cargás, para que lo veas con más claridad. Si estás pasando un momento difícil,
        hablar con un profesional es otra cosa, y vale la pena.
      </div>

      ${!this.hasData ? html`
        <div class="empty">
          <span class="serif">El espejo está en blanco.</span>
          <p>Todavía no cargaste nada, y así tiene que ser: acá no hay datos de nadie más.
          Empezá por tus valores, o mirá primero cómo funciona con datos ficticios.</p>
          <div class="row" style="justify-content:center">
            <button class="btn" @click=${() => this.go('valores')}>Empezar por mis valores</button>
            <button class="btn ghost" @click=${this.loadExample}>Cargar datos de ejemplo</button>
          </div>
        </div>` : html`
        <div class="stats">
          <div class="stat"><b>${vs ? `${vs.weightedCoherence}` : '—'}</b><span>coherencia con tus valores (0–10, ponderada)</span></div>
          <div class="stat"><b>${week.count ? (week.net > 0 ? `+${week.net}` : week.net) : '—'}</b><span>balance de energía, últimos 7 días</span></div>
          <div class="stat"><b>${stats.open}</b><span>decisiones abiertas</span></div>
          <div class="stat"><b>${stats.pendingReview}</b><span>decisiones esperando revisión</span></div>
        </div>
        ${vs?.biggestGap && valueGap(vs.biggestGap) >= 2 ? html`
          <p class="lede">Tu brecha más grande hoy: <strong>${vs.biggestGap.name}</strong>
          (importancia ${vs.biggestGap.importance}, coherencia ${vs.biggestGap.coherence}).
          No es un reproche; es el primer lugar donde mirar.</p>` : nothing}
        ${stats.pendingReview ? html`
          <p class="lede">Tenés ${stats.pendingReview} decisión(es) con fecha de revisión cumplida.
          <button class="btn small" @click=${() => this.go('decisiones')}>Revisarlas</button></p>` : nothing}
      `}

      <section class="block">
        <h3>Cómo se usa, en orden</h3>
        <p class="hint"><strong>1. Valores.</strong> Elegí los tuyos y puntuá cuánto importan contra
        cuánto los estás viviendo. La brecha entre las dos cifras es la conversación.</p>
        <p class="hint"><strong>2. Energía.</strong> Registrá en diez segundos qué te cargó y qué te
        descargó. En dos semanas el patrón se ve solo.</p>
        <p class="hint"><strong>3. Decisiones.</strong> Para lo importante: opciones, criterios con
        peso, matriz, premortem, regla 10/10/10 y checklist de sesgos. Después, diario: qué
        esperabas y qué pasó en realidad.</p>
        <p class="hint"><strong>4. Patrones.</strong> Estadísticas simples de tu propio diario.
        Describen; no diagnostican.</p>
      </section>
    `;
  }

  /* ---------- Valores ---------- */
  toggleCatalogValue(name) {
    const existing = this.state.values.find((v) => v.name === name);
    this.mutate((s) => {
      if (existing) s.values = s.values.filter((v) => v.id !== existing.id);
      else s.values = [...s.values, { id: uid(), name, importance: 8, coherence: 5, note: '' }];
    });
  }
  addCustomValue() {
    const name = this.field('custom-value');
    if (!name) return;
    if (this.state.values.some((v) => v.name.toLowerCase() === name.toLowerCase())) {
      this.say('Ese valor ya está en tu lista.'); return;
    }
    this.mutate((s) => { s.values = [...s.values, { id: uid(), name, importance: 8, coherence: 5, note: '' }]; });
    this.shadowRoot.getElementById('custom-value').value = '';
  }
  moveValue(id, dir) {
    this.mutate((s) => {
      const i = s.values.findIndex((v) => v.id === id);
      const j = i + dir;
      if (i < 0 || j < 0 || j >= s.values.length) return;
      [s.values[i], s.values[j]] = [s.values[j], s.values[i]];
    });
  }
  renderValues() {
    const vs = valuesSummary(this.state.values);
    const selected = new Set(this.state.values.map((v) => v.name));
    return html`
      <p class="kicker">Paso 1</p>
      <h2 class="page">Tus valores,<br>sin maquillaje.</h2>
      <p class="lede">Elegí entre 5 y 8. Para cada uno, dos cifras honestas: cuánto te importa
      y cuánto lo estás viviendo hoy. Nadie ve esto salvo vos.</p>

      <div class="chips" role="group" aria-label="Valores para elegir">
        ${VALUES_CATALOG.map((name) => html`
          <button class="chip" aria-pressed=${selected.has(name)} @click=${() => this.toggleCatalogValue(name)}>${name}</button>`)}
      </div>
      <div class="row">
        <div style="flex:1; min-width:220px">
          <label for="custom-value">¿Falta el tuyo? Agregalo con tus palabras</label>
          <input id="custom-value" type="text" maxlength="40" placeholder="Ej.: cuidar a mi vieja"
            @keydown=${(e) => { if (e.key === 'Enter') this.addCustomValue(); }}>
        </div>
        <button class="btn ghost" @click=${this.addCustomValue}>Agregar valor</button>
      </div>

      ${!this.state.values.length ? html`
        <div class="empty"><span class="serif">Todavía no elegiste valores.</span>
        Tocá los que te representen arriba. Si dudás entre dos, elegí el que defenderías
        cuando cuesta algo.</div>` : html`
        ${vs ? html`<div class="stats">
          <div class="stat"><b>${vs.weightedCoherence}</b><span>coherencia ponderada (0–10)</span></div>
          <div class="stat"><b>${vs.aligned}/${vs.count}</b><span>valores alineados (brecha ≤ 1)</span></div>
          <div class="stat"><b>${vs.biggestGap.name}</b><span>mayor brecha: ${valueGap(vs.biggestGap) > 0 ? '+' : ''}${valueGap(vs.biggestGap)}</span></div>
        </div>` : nothing}
        <p class="hint">El orden también dice algo: subí los que van primero en tu vida hoy,
        no en la que te gustaría contar.</p>
        ${this.state.values.map((v, i) => {
          const gap = valueGap(v);
          return html`
          <div class="value-row">
            <div class="rank" aria-hidden="true">${i + 1}</div>
            <div>
              <div class="value-head">
                <h4>${v.name}</h4>
                <span class="gap-tag ${Math.abs(gap) <= 1 ? 'ok' : 'bad'}">
                  ${gap > 1 ? `brecha de ${gap}` : gap < -1 ? `lo vivís más de lo que lo puntuás (${gap})` : 'alineado'}
                </span>
              </div>
              <div class="bar-track" aria-hidden="true">
                <div class="bar-fill ${Math.abs(gap) <= 1 ? 'sage' : ''}" style="width:${v.coherence * 10}%"></div>
              </div>
              <div class="sliders">
                <div>
                  <label for="imp-${v.id}">Importancia: <output>${v.importance}</output>/10</label>
                  <input id="imp-${v.id}" type="range" min="0" max="10" step="1" .value=${String(v.importance)}
                    @input=${(e) => this.mutate((s) => { s.values.find((x) => x.id === v.id).importance = Number(e.target.value); })}>
                </div>
                <div>
                  <label for="coh-${v.id}">Coherencia hoy: <output>${v.coherence}</output>/10</label>
                  <input id="coh-${v.id}" type="range" min="0" max="10" step="1" .value=${String(v.coherence)}
                    @input=${(e) => this.mutate((s) => { s.values.find((x) => x.id === v.id).coherence = Number(e.target.value); })}>
                </div>
              </div>
              <label for="note-${v.id}">¿Qué se ve cuando este valor está vivo? <small>Una frase concreta, no un eslogan.</small></label>
              <input id="note-${v.id}" type="text" maxlength="160" .value=${v.note || ''}
                placeholder="Ej.: ceno en casa cuatro noches por semana"
                @change=${(e) => this.mutate((s) => { s.values.find((x) => x.id === v.id).note = e.target.value; })}>
              <div class="row" style="margin-top:.6rem">
                <button class="icon-btn" aria-label="Subir ${v.name}" @click=${() => this.moveValue(v.id, -1)}>↑</button>
                <button class="icon-btn" aria-label="Bajar ${v.name}" @click=${() => this.moveValue(v.id, 1)}>↓</button>
                <button class="icon-btn" @click=${() => this.mutate((s) => { s.values = s.values.filter((x) => x.id !== v.id); })}>Quitar</button>
              </div>
            </div>
          </div>`;
        })}
      `}
    `;
  }

  /* ---------- Energía ---------- */
  addEnergy() {
    const activity = this.field('energy-activity');
    if (!activity) { this.say('Escribí qué actividad fue.'); return; }
    const date = this.field('energy-date') || new Date().toISOString().slice(0, 10);
    const category = this.field('energy-category');
    this.mutate((s) => {
      s.energy = [{ id: uid(), activity, delta: this.energyDelta, date, category, note: '' }, ...s.energy];
    });
    this.shadowRoot.getElementById('energy-activity').value = '';
    this.say(`Registrado: ${activity} (${this.energyDelta > 0 ? '+' : ''}${this.energyDelta}).`);
  }
  renderEnergy() {
    const all = energyBalance(this.state.energy);
    const week = energyBalance(this.state.energy, { sinceDays: 7 });
    const month = energyBalance(this.state.energy, { sinceDays: 30 });
    const byActivity = energyByActivity(this.state.energy);
    const maxAbs = Math.max(5, ...byActivity.map((a) => Math.abs(a.total)));
    const today = new Date().toISOString().slice(0, 10);
    return html`
      <p class="kicker">Paso 2</p>
      <h2 class="page">¿Qué te carga<br>y qué te descarga?</h2>
      <p class="lede">Registro rápido, sin diario íntimo: actividad y un número entre −5 y +5.
      La gracia no está en un día suelto, está en lo que se repite.</p>

      <section class="block">
        <h3>Registrar ahora</h3>
        <div class="grid2">
          <div>
            <label for="energy-activity">Actividad</label>
            <input id="energy-activity" type="text" maxlength="60" placeholder="Ej.: caminar sin el teléfono"
              @keydown=${(e) => { if (e.key === 'Enter') this.addEnergy(); }}>
          </div>
          <div>
            <label for="energy-category">Categoría <small>Opcional: trabajo, casa, cuerpo…</small></label>
            <input id="energy-category" type="text" maxlength="30" placeholder="Ej.: cuerpo">
          </div>
        </div>
        <div class="grid2">
          <div>
            <label for="energy-delta">Energía: <output>${this.energyDelta > 0 ? '+' : ''}${this.energyDelta}</output>
              <small>−5 te dejó vacío · 0 neutro · +5 te dejó encendido</small></label>
            <input id="energy-delta" type="range" min="-5" max="5" step="1" .value=${String(this.energyDelta)}
              @input=${(e) => { this.energyDelta = Number(e.target.value); }}>
          </div>
          <div>
            <label for="energy-date">Fecha</label>
            <input id="energy-date" type="date" .value=${today}>
          </div>
        </div>
        <p><button class="btn" @click=${this.addEnergy}>Registrar</button></p>
      </section>

      ${!this.state.energy.length ? html`
        <div class="empty"><span class="serif">Sin registros todavía.</span>
        Cargá tres cosas de hoy: una que te dio energía, una que te la quitó y una neutra.
        Con eso ya hay espejo.</div>` : html`
        <div class="stats">
          <div class="stat"><b>${week.net > 0 ? '+' : ''}${week.net}</b><span>balance 7 días (${week.count} registros)</span></div>
          <div class="stat"><b>${month.net > 0 ? '+' : ''}${month.net}</b><span>balance 30 días (${month.count} registros)</span></div>
          <div class="stat"><b>+${all.positive} / ${all.negative}</b><span>total que suma / total que resta</span></div>
        </div>

        <section class="block">
          <h3>Por actividad</h3>
          <p class="hint">Suma histórica de cada actividad. Lo de la derecha te carga; lo de la
          izquierda te descarga. Mirá sobre todo lo que se repite muchas veces.</p>
          ${byActivity.map((a) => {
            const pct = Math.abs(a.total) / maxAbs * 50;
            const pos = a.total >= 0;
            return html`<div class="diverging">
              <span>${a.activity} <small>(${a.count}×, prom. ${a.average > 0 ? '+' : ''}${a.average})</small></span>
              <div class="track" aria-hidden="true">
                <div class="fill" style="${pos ? `left:50%;width:${pct}%;background:var(--sage)` : `right:50%;width:${pct}%;background:var(--terra)`}"></div>
              </div>
              <span class="${pos ? 'energy-pos' : 'energy-neg'}">${a.total > 0 ? '+' : ''}${a.total}</span>
            </div>`;
          })}
        </section>

        <section class="block">
          <h3>Últimos registros</h3>
          <div class="scroll-x"><table>
            <thead><tr><th>Fecha</th><th>Actividad</th><th>Categoría</th><th>Energía</th><th><span class="sr-only">Acciones</span></th></tr></thead>
            <tbody>
              ${[...this.state.energy].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 30).map((e) => html`
                <tr>
                  <td>${e.date}</td><td>${e.activity}</td><td>${e.category || '—'}</td>
                  <td class="${e.delta >= 0 ? 'energy-pos' : 'energy-neg'}">${e.delta > 0 ? '+' : ''}${e.delta}</td>
                  <td><button class="icon-btn" aria-label="Borrar registro ${e.activity}"
                    @click=${() => this.mutate((s) => { s.energy = s.energy.filter((x) => x.id !== e.id); })}>Borrar</button></td>
                </tr>`)}
            </tbody>
          </table></div>
        </section>
      `}
    `;
  }

  /* ---------- Decisiones ---------- */
  newDecision() {
    const title = this.field('new-decision-title') || 'Decisión sin título';
    const d = {
      id: uid(), title, context: '', created: new Date().toISOString().slice(0, 10),
      reviewDate: '', options: [{ id: uid(), name: 'Opción A' }, { id: uid(), name: 'Opción B' }],
      criteria: [{ id: uid(), name: 'Lo que más me importa', weight: 8 }],
      scores: {}, premortem: '', t10: { m10: '', m10mo: '', y10: '' },
      biases: {}, chosen: '', expectation: '', confidence: '', outcome: '', outcomeRating: '', lessons: '',
    };
    this.mutate((s) => { s.decisions = [d, ...s.decisions]; });
    this.selectedDecisionId = d.id;
  }
  updateDecision(id, fn) {
    this.mutate((s) => { const d = s.decisions.find((x) => x.id === id); if (d) fn(d); });
  }
  decisionStatus(d) {
    if (d.outcomeRating) return ['revisada', 'done'];
    if (d.chosen) return ['decidida · diario abierto', 'done'];
    return ['abierta', 'open'];
  }

  renderDecisions() {
    const d = this.selectedDecision;
    return html`
      <p class="kicker">Paso 3</p>
      <h2 class="page">Decidir con<br>los ojos abiertos.</h2>
      <p class="lede">La matriz no decide por vos: obliga a declarar qué pesa y cuánto.
      Después vienen el premortem, el 10/10/10 y los sesgos, que es donde la decisión
      se vuelve honesta.</p>

      <div class="row" style="margin-top:1.4rem">
        <div style="flex:1; min-width:240px">
          <label for="new-decision-title">Nueva decisión importante</label>
          <input id="new-decision-title" type="text" maxlength="90" placeholder="Ej.: ¿acepto la oferta o me quedo?"
            @keydown=${(e) => { if (e.key === 'Enter') this.newDecision(); }}>
        </div>
        <button class="btn" @click=${this.newDecision}>Crear decisión</button>
      </div>

      ${!this.state.decisions.length ? html`
        <div class="empty"><span class="serif">Ninguna decisión cargada.</span>
        Traé una real, de las que te dan vueltas en la cabeza a las 3 de la mañana.
        Para las chicas no hace falta espejo.</div>` : html`
        <ul class="decision-list">
          ${this.state.decisions.map((x) => {
            const [label, cls] = this.decisionStatus(x);
            return html`<li><button @click=${() => { this.selectedDecisionId = x.id; this.message = ''; }}
              aria-current=${this.selectedDecisionId === x.id ? 'true' : 'false'}>
              <span class="t">${x.title}</span>
              <span class="pill ${cls}">${label}${x.reviewDate && !x.outcomeRating ? ` · revisar ${x.reviewDate}` : ''}</span>
            </button></li>`;
          })}
        </ul>
      `}
      ${d ? this.renderDecisionEditor(d) : nothing}
    `;
  }

  renderDecisionEditor(d) {
    const verdict = decisionVerdict(d);
    const sens = sensitivity(d);
    const upd = (fn) => this.updateDecision(d.id, fn);
    return html`
      <hr class="rule">
      <label for="d-title">Título</label>
      <input id="d-title" type="text" maxlength="90" .value=${d.title}
        @change=${(e) => upd((x) => { x.title = e.target.value; })}>
      <label for="d-context">Contexto <small>Los hechos, sin adjetivos. ¿Qué sabés seguro y qué estás suponiendo?</small></label>
      <textarea id="d-context" .value=${d.context || ''}
        @change=${(e) => upd((x) => { x.context = e.target.value; })}></textarea>

      <section class="block">
        <h3>Opciones y criterios</h3>
        <p class="hint">Criterios con peso de 0 a 10: cuánto debería importar cada uno
        <em>para vos</em>, no cuánto importa en general. Puntuá cada opción de 0 a 10
        en cada criterio. La matriz normaliza los pesos sola.</p>
        <div class="grid2">
          <div>
            <h4 class="serif">Opciones</h4>
            ${d.options.map((o) => html`<div class="row" style="margin-bottom:.5rem">
              <input type="text" maxlength="60" .value=${o.name} aria-label="Nombre de la opción"
                style="flex:1" @change=${(e) => upd((x) => { x.options.find((y) => y.id === o.id).name = e.target.value; })}>
              <button class="icon-btn" aria-label="Quitar opción ${o.name}"
                @click=${() => upd((x) => { x.options = x.options.filter((y) => y.id !== o.id); delete x.scores[o.id]; })}>Quitar</button>
            </div>`)}
            <button class="btn ghost small" @click=${() => upd((x) => { x.options = [...x.options, { id: uid(), name: `Opción ${String.fromCharCode(65 + x.options.length)}` }]; })}>+ Agregar opción</button>
          </div>
          <div>
            <h4 class="serif">Criterios (peso 0–10)</h4>
            ${d.criteria.map((c) => html`<div class="row" style="margin-bottom:.5rem">
              <input type="text" maxlength="50" .value=${c.name} aria-label="Nombre del criterio"
                style="flex:1" @change=${(e) => upd((x) => { x.criteria.find((y) => y.id === c.id).name = e.target.value; })}>
              <input type="number" min="0" max="10" step="1" .value=${String(c.weight)} aria-label="Peso de ${c.name}"
                style="width:4.6rem" @change=${(e) => upd((x) => { x.criteria.find((y) => y.id === c.id).weight = clamp(e.target.value, 0, 10); })}>
              <button class="icon-btn" aria-label="Quitar criterio ${c.name}"
                @click=${() => upd((x) => { x.criteria = x.criteria.filter((y) => y.id !== c.id); })}>Quitar</button>
            </div>`)}
            <button class="btn ghost small" @click=${() => upd((x) => { x.criteria = [...x.criteria, { id: uid(), name: 'Nuevo criterio', weight: 5 }]; })}>+ Agregar criterio</button>
          </div>
        </div>

        ${d.options.length && d.criteria.length ? html`
        <div class="scroll-x"><table aria-label="Matriz de puntuación">
          <thead><tr><th>Opción \\ criterio</th>${d.criteria.map((c) => html`<th>${c.name} <small>(peso ${c.weight})</small></th>`)}</tr></thead>
          <tbody>
            ${d.options.map((o) => html`<tr>
              <td><strong>${o.name}</strong></td>
              ${d.criteria.map((c) => html`<td>
                <input type="number" min="0" max="10" step="0.5"
                  .value=${String(d.scores?.[o.id]?.[c.id] ?? 0)}
                  aria-label="${o.name} en ${c.name}, de 0 a 10"
                  @change=${(e) => upd((x) => {
                    x.scores[o.id] = x.scores[o.id] || {};
                    x.scores[o.id][c.id] = clamp(e.target.value, 0, 10);
                  })}>
              </td>`)}
            </tr>`)}
          </tbody>
        </table></div>` : nothing}
      </section>

      ${verdict.winner && d.options.length >= 2 ? html`
        <div class="verdict" aria-live="polite">
          <p class="kicker">Según tus propios pesos</p>
          <p class="winner">${verdict.winner.name}</p>
          <p>${verdict.tie
            ? 'Empate técnico: la matriz no separa. La decisión está en otro lado; mirá el premortem y el 10/10/10.'
            : `Gana por ${verdict.margin} puntos sobre la segunda. Un margen chico pide más conversación; uno grande, menos.`}</p>
        </div>
        ${verdict.ranking.map((r) => html`
          <div class="rank-row">
            <span>${r.name}</span>
            <div class="bar-track" aria-hidden="true"><div class="bar-fill" style="width:${r.total * 10}%"></div></div>
            <span class="score">${r.total}</span>
          </div>`)}
      ` : html`<p class="hint">Cargá al menos dos opciones para ver el resultado ponderado.</p>`}

      ${sens ? html`
      <section class="block">
        <h3>Sensibilidad: ¿y si tu criterio principal pesa distinto?</h3>
        <p class="hint">Tu criterio con más peso es <strong>«${sens.mainCriterion.name}»</strong>.
        ${sens.robust
          ? 'El ganador no cambia aunque ese criterio desaparezca o se triplique: decisión robusta, al menos sobre el papel.'
          : 'El ganador cambia según cuánto pese ese criterio. Ahí está la verdadera discusión: no es qué opción, es cuánto te importa eso.'}</p>
        <div class="scroll-x"><table>
          <thead><tr><th>Escenario</th><th>Ganaría</th><th>Puntaje</th></tr></thead>
          <tbody>${sens.scenarios.map((s) => html`
            <tr><td>${s.label}</td><td><strong>${s.winner}</strong></td><td>${s.winnerTotal}</td></tr>`)}
          </tbody>
        </table></div>
      </section>` : nothing}

      <section class="block">
        <h3>Premortem</h3>
        <label for="d-premortem">Imaginá que ya pasó un año y salió mal. ¿Por qué salió mal?
          <small>Escribilo en pasado, como si ya hubiera pasado. Ahí aparecen los riesgos que el optimismo esconde.</small></label>
        <textarea id="d-premortem" .value=${d.premortem || ''}
          @change=${(e) => upd((x) => { x.premortem = e.target.value; })}></textarea>
      </section>

      <section class="block">
        <h3>Regla 10 / 10 / 10</h3>
        <p class="hint">La misma decisión, tres distancias. Lo que en 10 minutos es un drama,
        en 10 años suele ser una nota al pie.</p>
        <div class="grid3">
          <div><label for="d-t10m">En 10 minutos…</label>
            <textarea id="d-t10m" .value=${d.t10?.m10 || ''} @change=${(e) => upd((x) => { x.t10.m10 = e.target.value; })}></textarea></div>
          <div><label for="d-t10mo">En 10 meses…</label>
            <textarea id="d-t10mo" .value=${d.t10?.m10mo || ''} @change=${(e) => upd((x) => { x.t10.m10mo = e.target.value; })}></textarea></div>
          <div><label for="d-t10y">En 10 años…</label>
            <textarea id="d-t10y" .value=${d.t10?.y10 || ''} @change=${(e) => upd((x) => { x.t10.y10 = e.target.value; })}></textarea></div>
        </div>
      </section>

      <section class="block">
        <h3>Checklist de sesgos</h3>
        <p class="hint">Marcá los que reconozcas en vos <em>en esta</em> decisión. No es un examen:
        reconocer uno ya cambia la conversación.</p>
        ${BIASES.map((b) => html`
          <div class="bias">
            <input type="checkbox" id="bias-${d.id}-${b.key}" .checked=${Boolean(d.biases?.[b.key])}
              @change=${(e) => upd((x) => { x.biases[b.key] = e.target.checked; })}>
            <label for="bias-${d.id}-${b.key}">${b.name}<small>${b.hint}</small></label>
          </div>`)}
      </section>

      <section class="block">
        <h3>Diario de decisión</h3>
        <p class="hint">Lo que escribas hoy es lo que tu yo de dentro de unos meses va a poder
        contrastar. Sin esto, la memoria reescribe la historia a su favor.</p>
        <div class="grid2">
          <div>
            <label for="d-chosen">¿Qué elegís?</label>
            <select id="d-chosen" .value=${d.chosen || ''}
              @change=${(e) => upd((x) => { x.chosen = e.target.value; })}>
              <option value="">Todavía no decidí</option>
              ${d.options.map((o) => html`<option value=${o.id}>${o.name}</option>`)}
            </select>
          </div>
          <div>
            <label for="d-review">Fecha de revisión</label>
            <input id="d-review" type="date" .value=${d.reviewDate || ''}
              @change=${(e) => upd((x) => { x.reviewDate = e.target.value; })}>
          </div>
        </div>
        <label for="d-expectation">¿Qué esperás que pase?
          <small>Concreto y comprobable: «en tres meses…». Si no se puede comprobar, no es una expectativa, es un deseo.</small></label>
        <textarea id="d-expectation" .value=${d.expectation || ''}
          @change=${(e) => upd((x) => { x.expectation = e.target.value; })}></textarea>
        <label for="d-confidence">¿Cuánta confianza tenés? (0–100 %)</label>
        <input id="d-confidence" type="number" min="0" max="100" step="5"
          .value=${d.confidence === '' || d.confidence == null ? '' : String(d.confidence)}
          style="max-width:9rem"
          @change=${(e) => upd((x) => { x.confidence = e.target.value === '' ? '' : clamp(e.target.value, 0, 100); })}>

        <hr class="rule">
        <h4 class="serif" style="font-size:1.2rem">Al revisar: ¿qué pasó en realidad?</h4>
        <label for="d-outcome">Lo que pasó</label>
        <textarea id="d-outcome" .value=${d.outcome || ''}
          @change=${(e) => upd((x) => { x.outcome = e.target.value; })}></textarea>
        <div class="grid2">
          <div>
            <label for="d-rating">Contra lo que esperabas, salió…</label>
            <select id="d-rating" .value=${d.outcomeRating || ''}
              @change=${(e) => upd((x) => { x.outcomeRating = e.target.value; })}>
              <option value="">Todavía no revisé</option>
              <option value="mejor">Mejor de lo esperado</option>
              <option value="igual">Más o menos como esperaba</option>
              <option value="peor">Peor de lo esperado</option>
            </select>
          </div>
          <div>
            <label for="d-lessons">¿Qué aprendés para la próxima?</label>
            <input id="d-lessons" type="text" maxlength="220" .value=${d.lessons || ''}
              @change=${(e) => upd((x) => { x.lessons = e.target.value; })}>
          </div>
        </div>
      </section>

      <p style="margin-top:2rem">
        <button class="btn danger small" @click=${() => {
          if (confirm(`¿Borrar la decisión «${d.title}» y su diario?`)) {
            this.mutate((s) => { s.decisions = s.decisions.filter((x) => x.id !== d.id); });
            this.selectedDecisionId = null;
          }
        }}>Borrar esta decisión</button>
      </p>
    `;
  }

  /* ---------- Patrones ---------- */
  renderPatterns() {
    const stats = decisionStats(this.state.decisions);
    const vs = valuesSummary(this.state.values);
    const byActivity = energyByActivity(this.state.energy);
    const topGain = byActivity[0];
    const topDrain = byActivity[byActivity.length - 1];
    if (!this.hasData) return html`
      <p class="kicker">Paso 4</p>
      <h2 class="page">Patrones,<br>cuando haya datos.</h2>
      <div class="empty"><span class="serif">Todavía no hay nada que contar.</span>
      Los patrones salen de tu propio diario: valores, energía y decisiones revisadas.
      Sin datos, cualquier «patrón» sería inventado, y acá no inventamos.</div>`;
    return html`
      <p class="kicker">Paso 4</p>
      <h2 class="page">Lo que tu diario<br>ya sabe de vos.</h2>
      <p class="lede">Estadísticas simples y descriptivas de lo que vos cargaste.
      Con pocos datos, tomalas como pistas, no como verdades. Nada de esto es un diagnóstico.</p>

      <div class="stats">
        <div class="stat"><b>${stats.total}</b><span>decisiones registradas</span></div>
        <div class="stat"><b>${stats.reviewed}</b><span>decisiones revisadas</span></div>
        <div class="stat"><b>${stats.okRate == null ? '—' : `${stats.okRate}%`}</b>
          <span>salieron igual o mejor de lo esperado (n=${stats.reviewed})</span></div>
        <div class="stat"><b>${stats.avgConfidence == null ? '—' : `${stats.avgConfidence}%`}</b>
          <span>confianza media que declaraste al decidir</span></div>
      </div>

      ${stats.reviewed >= 3 && stats.avgConfidence != null && stats.okRate != null ? html`
        <p class="lede">${stats.avgConfidence - stats.okRate >= 20
          ? `Declarás en promedio ${stats.avgConfidence}% de confianza y las cosas salen igual o mejor el ${stats.okRate}% de las veces. Hay una brecha de optimismo para mirar, sin drama.`
          : stats.okRate - stats.avgConfidence >= 20
            ? `Las cosas salen igual o mejor el ${stats.okRate}% de las veces, más de lo que tu confianza media (${stats.avgConfidence}%) anticipaba. Quizá te subestimás.`
            : `Tu confianza media (${stats.avgConfidence}%) y tus resultados (${stats.okRate}% igual o mejor) van bastante de la mano. Buena calibración.`}</p>`
        : html`<p class="hint">Cuando revises al menos 3 decisiones con confianza declarada,
          acá aparece tu calibración: si tu confianza anticipa bien tus resultados.</p>`}

      <section class="block">
        <h3>Sesgos que más reconocés</h3>
        ${stats.topBiases.length ? html`
          <div class="scroll-x"><table>
            <thead><tr><th>Sesgo</th><th>Veces marcado</th></tr></thead>
            <tbody>${stats.topBiases.map((b) => html`<tr><td>${b.name}</td><td>${b.count}</td></tr>`)}</tbody>
          </table></div>
          <p class="hint">Reconocerlos es el trabajo. El que más se repite es el que conviene
          tener a mano la próxima vez que decidas algo grande.</p>`
          : html`<p class="hint">Todavía no marcaste sesgos en ninguna decisión.</p>`}
      </section>

      <section class="block">
        <h3>Valores y energía, en una frase</h3>
        ${vs ? html`<p class="hint">Coherencia ponderada con tus valores: <strong>${vs.weightedCoherence}/10</strong>.
          Mayor brecha: <strong>${vs.biggestGap.name}</strong> (importancia ${vs.biggestGap.importance},
          coherencia ${vs.biggestGap.coherence}). Valor más alineado: <strong>${vs.mostAligned.name}</strong>.</p>`
          : html`<p class="hint">Sin valores cargados todavía.</p>`}
        ${byActivity.length ? html`<p class="hint">Lo que más te carga: <strong>${topGain.activity}</strong>
          (${topGain.total > 0 ? '+' : ''}${topGain.total} en ${topGain.count} registros).
          ${topDrain && topDrain.total < 0 ? html`Lo que más te descarga: <strong>${topDrain.activity}</strong>
          (${topDrain.total} en ${topDrain.count} registros).` : nothing}</p>`
          : html`<p class="hint">Sin registros de energía todavía.</p>`}
      </section>
    `;
  }

  /* ---------- Datos ---------- */
  renderData() {
    return html`
      <p class="kicker">Privacidad</p>
      <h2 class="page">Tus datos son tuyos.<br>Literalmente.</h2>
      <p class="lede">Espejo no tiene cuenta, ni servidor, ni rastreadores, ni claves.
      Todo lo que cargás vive en el almacenamiento local de este navegador
      (<code>localStorage</code>). Si cambiás de navegador o borrás los datos del sitio,
      se va. Por eso existe la exportación.</p>

      <section class="block">
        <h3>Copia de seguridad</h3>
        <div class="row">
          <button class="btn" @click=${this.exportJson}>Exportar JSON</button>
          <label class="btn ghost" for="import-file" style="margin:0; cursor:pointer">Importar JSON</label>
          <input id="import-file" type="file" accept="application/json,.json" class="sr-only"
            @change=${this.importJson}>
        </div>
        <p class="hint">Importar reemplaza los datos actuales (te pide confirmación antes).</p>
      </section>

      <section class="block">
        <h3>Datos de ejemplo</h3>
        <p class="hint">Ficticios y marcados como ejemplo, para explorar sin cargar nada tuyo.
        Cargarlos reemplaza lo que haya.</p>
        <button class="btn ghost" @click=${this.loadExample}>Cargar datos de ejemplo</button>
      </section>

      <section class="block">
        <h3>Borrar todo</h3>
        <p class="hint">Borra valores, energía y decisiones de este navegador. No hay papelera
        ni copia en ningún servidor: si no exportaste, no vuelve.</p>
        <button class="btn danger" @click=${this.clearAll}>Borrar todos mis datos</button>
      </section>

      <div class="notice" role="note">
        <strong>Recordatorio honesto:</strong> Espejo es una herramienta de reflexión, no terapia
        ni diagnóstico psicológico. Ordena lo que vos cargás; interpretarlo es trabajo tuyo,
        y si hace falta, de un profesional.
      </div>
    `;
  }

  render() {
    const views = {
      inicio: () => this.renderHome(),
      valores: () => this.renderValues(),
      energia: () => this.renderEnergy(),
      decisiones: () => this.renderDecisions(),
      patrones: () => this.renderPatterns(),
      datos: () => this.renderData(),
    };
    return html`
      <div class="layout">
        <aside>
          <div class="brand">
            <div class="arch" aria-hidden="true"><span>✳</span></div>
            <h1>Espejo</h1>
            <p>mirate antes de decidir</p>
          </div>
          <nav aria-label="Secciones">
            ${TABS.map(([key, label]) => html`
              <button aria-current=${this.tab === key ? 'page' : 'false'}
                @click=${() => this.go(key)}>${label}</button>`)}
          </nav>
          <p class="aside-note">Sin cuenta, sin servidor, sin rastreadores.
          Tus datos quedan en este navegador.</p>
        </aside>
        <main>
          ${this.state.isExample && this.hasData ? html`
            <div class="message" role="status">Estás viendo <strong>datos de ejemplo ficticios</strong>.
              <button class="btn ghost small" @click=${this.clearAll}>Borrarlos</button></div>` : nothing}
          ${this.message ? html`<div class="message" role="status" aria-live="polite">${this.message}</div>` : nothing}
          ${views[this.tab]()}
          <footer>
            Espejo · Herramienta de reflexión personal, no terapia ni diagnóstico.
            Hecha con Lit (Web Components). Tus datos nunca salen de tu navegador.
          </footer>
        </main>
      </div>
    `;
  }
}

customElements.define('espejo-app', EspejoApp);
