// LadderBeat — interfaz TypeScript. El motor PLC vive en Rust/WASM (plc.rs).
declare const WASM_B64: string;

type ElemKind = 1 | 2 | 3 | 4 | 5 | 6 | 7;
interface Elem { kind: ElemKind; v: number; preset: number; aux: number }
interface Rung { coil: number; coilKind: 0 | 1 | 2; branches: Elem[][] }
interface Program { name: string; bpm: number; rungs: Rung[] }

const MAX_RUNGS = 12, MAX_BRANCHES = 3, MAX_ELEMS = 5, VARS = 24;
const INPUTS = ["I0 semicorchea", "I1 negra", "I2 caja (2 y 4)", "I3 corchea", "I4 botón manual", "I5 interruptor", "I6 inicio compás", "I7 fill final"];
const OUTPUTS = ["Q0 bombo", "Q1 caja", "Q2 hi-hat", "Q3 bajo", "Q4 nota", "Q5 luces"];
const KIND_NAMES: Record<number, string> = { 1: "Contacto NA", 2: "Contacto NC", 3: "TON retardo ON", 4: "TOF retardo OFF", 5: "CTU contador", 6: "R_TRIG flanco ↑", 7: "F_TRIG flanco ↓" };
const varName = (v: number) => v < 8 ? "I" + v : v < 16 ? "M" + (v - 8) : "Q" + (v - 16);
const el = (kind: ElemKind, v = 0, preset = 0, aux = 6): Elem => ({ kind, v, preset, aux });
const rung = (coil: number, branches: Elem[][], coilKind: 0 | 1 | 2 = 0): Rung => ({ coil, coilKind, branches });

const EXAMPLES: Program[] = [
  { name: "Cuatro por el suelo", bpm: 124, rungs: [
    rung(16, [[el(1, 1)]]),
    rung(17, [[el(1, 2)]]),
    rung(18, [[el(1, 0), el(2, 1)]]),
    rung(19, [[el(1, 3), el(2, 1)]]),
    rung(20, [[el(1, 0), el(5, 0, 7, 6), el(6)]]),
    rung(21, [[el(1, 6)]], 1),
    rung(21, [[el(1, 7)]], 2),
  ]},
  { name: "Groove con memoria", bpm: 104, rungs: [
    rung(8, [[el(1, 4)]], 1),
    rung(8, [[el(1, 4), el(3, 0, 900)]], 2),
    rung(16, [[el(1, 1)], [el(1, 7), el(1, 8)]]),
    rung(17, [[el(1, 2)]]),
    rung(18, [[el(1, 0), el(2, 3)], [el(1, 8), el(1, 3)]]),
    rung(19, [[el(1, 3), el(4, 0, 180)]]),
    rung(20, [[el(1, 0), el(5, 0, 5, 6), el(6)]]),
    rung(21, [[el(1, 8)]]),
  ]},
  { name: "Solo dos temporizadores", bpm: 118, rungs: [
    rung(16, [[el(1, 1)]]),
    rung(17, [[el(1, 2)]]),
    rung(18, [[el(1, 0)]]),
    rung(19, [[el(1, 1), el(3, 0, 140)]]),
    rung(20, [[el(1, 2), el(3, 0, 260)]]),
    rung(21, [[el(1, 3), el(2, 1)]]),
  ]},
  { name: "Fábrica de noche", bpm: 96, rungs: [
    rung(16, [[el(1, 6)], [el(1, 2), el(2, 5)]]),
    rung(17, [[el(1, 2), el(1, 5)]]),
    rung(18, [[el(1, 0), el(5, 0, 3, 6), el(6)]]),
    rung(19, [[el(1, 3), el(7)]]),
    rung(20, [[el(1, 0), el(5, 0, 11, 6), el(6)]]),
    rung(21, [[el(1, 5), el(4, 0, 400)]]),
  ]},
];

let program: Program = structuredClone(EXAMPLES[0]);
let selected = { r: 0, b: 0, e: 0 };
let wasm: any = null, mem: Int32Array | null = null;
let playing = false, step = 0, nextStepAt = 0, lastScan = 0, scanCount = 0;
let manual = false, toggle = true;
let prevQ = [0, 0, 0, 0, 0, 0];
let audio: AudioContext | null = null, master: GainNode | null = null;
const $ = (id: string) => document.getElementById(id)!;

async function initWasm() {
  const bytes = Uint8Array.from(atob(WASM_B64), c => c.charCodeAt(0));
  const { instance } = await WebAssembly.instantiate(bytes, {});
  wasm = instance.exports;
  mem = new Int32Array(wasm.memory.buffer);
  syncProgram(); wasm.reset_state();
}
function syncProgram() {
  if (!wasm || !mem) return;
  const base = wasm.prog_ptr() / 4;
  mem.fill(0, base, base + MAX_RUNGS * (3 + MAX_BRANCHES * MAX_ELEMS * 4));
  program.rungs.slice(0, MAX_RUNGS).forEach((r, ri) => {
    const b = base + ri * (3 + MAX_BRANCHES * MAX_ELEMS * 4);
    mem![b] = r.coil; mem![b + 1] = r.coilKind; mem![b + 2] = Math.min(r.branches.length, MAX_BRANCHES);
    r.branches.slice(0, MAX_BRANCHES).forEach((br, bi) =>
      br.slice(0, MAX_ELEMS).forEach((e, ei) => {
        const eb = b + 3 + (bi * MAX_ELEMS + ei) * 4;
        mem![eb] = e.kind; mem![eb + 1] = e.v; mem![eb + 2] = e.preset; mem![eb + 3] = e.aux;
      }));
  });
}
function inputsFor(s: number): number[] {
  return [1, s % 4 === 0 ? 1 : 0, (s === 4 || s === 12) ? 1 : 0, s % 2 === 0 ? 1 : 0,
    manual ? 1 : 0, toggle ? 1 : 0, s === 0 ? 1 : 0, s >= 14 ? 1 : 0];
}
function doScan(dt: number, inputs: number[]) {
  if (!wasm || !mem) return;
  const sb = wasm.state_ptr() / 4;
  for (let i = 0; i < 8; i++) mem[sb + i] = inputs[i];
  wasm.scan(dt);
  scanCount++;
  for (let q = 0; q < 6; q++) {
    const v = mem[sb + 16 + q];
    if (v && !prevQ[q] && playing) trigger(q);
    prevQ[q] = v;
  }
  paintState();
}
// ---------- Audio ----------
function ensureAudio() {
  if (audio) { audio.resume(); return; }
  audio = new AudioContext();
  const comp = audio.createDynamicsCompressor();
  master = audio.createGain(); master.gain.value = Number(($("vol") as HTMLInputElement).value);
  master.connect(comp); comp.connect(audio.destination);
}
function noise(dur: number): AudioBufferSourceNode {
  const buf = audio!.createBuffer(1, audio!.sampleRate * dur, audio!.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const src = audio!.createBufferSource(); src.buffer = buf; return src;
}
function trigger(q: number) {
  if (!audio || !master) return;
  const t = audio.currentTime;
  const pad = document.querySelector(`[data-pad="${q}"]`);
  pad?.classList.add("hit"); setTimeout(() => pad?.classList.remove("hit"), 130);
  if (q === 0) {
    const o = audio.createOscillator(), g = audio.createGain();
    o.frequency.setValueAtTime(150, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    g.gain.setValueAtTime(1, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
  } else if (q === 1) {
    const n = noise(0.18), f = audio.createBiquadFilter(), g = audio.createGain();
    f.type = "bandpass"; f.frequency.value = 1900;
    g.gain.setValueAtTime(0.7, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
    n.connect(f); f.connect(g); g.connect(master); n.start(t);
  } else if (q === 2) {
    const n = noise(0.06), f = audio.createBiquadFilter(), g = audio.createGain();
    f.type = "highpass"; f.frequency.value = 7500;
    g.gain.setValueAtTime(step % 2 ? 0.16 : 0.28, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    n.connect(f); f.connect(g); g.connect(master); n.start(t);
  } else if (q === 3 || q === 4) {
    const bassNotes = [55, 55, 65.41, 49];
    const scale = [220, 261.63, 293.66, 329.63, 392, 440];
    const freq = q === 3 ? bassNotes[Math.floor(step / 4) % 4] : scale[(step + scanCount) % scale.length];
    const o = audio.createOscillator(), f = audio.createBiquadFilter(), g = audio.createGain();
    o.type = q === 3 ? "sawtooth" : "square"; o.frequency.value = freq;
    f.type = "lowpass"; f.frequency.setValueAtTime(q === 3 ? 500 : 2400, t);
    f.frequency.exponentialRampToValueAtTime(180, t + 0.22);
    g.gain.setValueAtTime(q === 3 ? 0.5 : 0.16, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.26);
    o.connect(f); f.connect(g); g.connect(master); o.start(t); o.stop(t + 0.3);
  }
}
// ---------- Transporte / reloj ----------
function tick(now: number) {
  requestAnimationFrame(tick);
  if (!playing) return;
  const stepMs = 60000 / program.bpm / 4;
  if (now >= nextStepAt) {
    step = (step + 1) % 16;
    nextStepAt = now + stepMs;
    document.querySelectorAll(".step").forEach((s, i) => s.classList.toggle("on", i === step));
    doScan(Math.max(1, Math.round(now - lastScan)), inputsFor(step));
    lastScan = now;
    // pulso corto: a mitad de paso bajan las entradas de reloj
    setTimeout(() => { if (playing) doScan(Math.round(stepMs / 2), [0,0,0,0, manual?1:0, toggle?1:0, 0,0]); }, stepMs / 2);
  }
}
function setPlaying(on: boolean) {
  playing = on;
  if (on) { ensureAudio(); step = 15; nextStepAt = performance.now(); lastScan = performance.now(); }
  $("play").textContent = on ? "■ STOP" : "▶ RUN";
  $("play").classList.toggle("running", on);
  $("runled").classList.toggle("on", on);
}
// ---------- Render editor ----------
function elemLabel(e: Elem): string {
  switch (e.kind) {
    case 1: return `─| |─ ${varName(e.v)}`;
    case 2: return `─|/|─ ${varName(e.v)}`;
    case 3: return `TON ${e.preset}ms`;
    case 4: return `TOF ${e.preset}ms`;
    case 5: return `CTU ≥${e.preset} rst:${varName(e.aux)}`;
    case 6: return `R_TRIG ↑`;
    case 7: return `F_TRIG ↓`;
  }
}
function render() {
  ($("progname") as HTMLInputElement).value = program.name;
  ($("bpm") as HTMLInputElement).value = String(program.bpm);
  $("bpmval").textContent = program.bpm + " BPM";
  const host = $("rungs"); host.innerHTML = "";
  program.rungs.forEach((r, ri) => {
    const div = document.createElement("div"); div.className = "rung"; div.dataset.rung = String(ri);
    const branches = r.branches.map((br, bi) =>
      `<div class="branch">${br.map((e, ei) =>
        `<button type="button" class="elem ${selected.r===ri&&selected.b===bi&&selected.e===ei?"sel":""}" data-r="${ri}" data-b="${bi}" data-e="${ei}">${elemLabel(e)}</button>`).join('<span class="wire"></span>') || '<span class="empty">rama vacía</span>'}</div>`).join("");
    const coil = r.coilKind === 1 ? `─(S)─ ${varName(r.coil)}` : r.coilKind === 2 ? `─(R)─ ${varName(r.coil)}` : `─( )─ ${varName(r.coil)}`;
    div.innerHTML = `<span class="rail"></span><div class="branches">${branches}</div><button type="button" class="coil" data-coil="${ri}">${coil}</button><span class="rail"></span>`;
    host.appendChild(div);
  });
  host.querySelectorAll(".elem").forEach(b => b.addEventListener("click", () => {
    selected = { r: Number((b as HTMLElement).dataset.r), b: Number((b as HTMLElement).dataset.b), e: Number((b as HTMLElement).dataset.e) };
    render();
  }));
  host.querySelectorAll("[data-coil]").forEach(b => b.addEventListener("click", () => {
    selected = { r: Number((b as HTMLElement).dataset.coil), b: -1, e: -1 }; render();
  }));
  renderInspector(); syncProgram(); paintState();
}
function paintState() {
  if (!wasm || !mem) return;
  const sb = wasm.state_ptr() / 4, vb = wasm.view_ptr() / 4;
  document.querySelectorAll<HTMLElement>(".rung").forEach((div, ri) => {
    div.classList.toggle("live", mem![vb + ri * (1 + MAX_BRANCHES * MAX_ELEMS)] !== 0);
    div.querySelectorAll<HTMLElement>(".elem").forEach(btn => {
      const b = Number(btn.dataset.b), e = Number(btn.dataset.e);
      btn.classList.toggle("live", mem![vb + ri * (1 + MAX_BRANCHES * MAX_ELEMS) + 1 + b * MAX_ELEMS + e] !== 0);
    });
    const coilBtn = div.querySelector(".coil") as HTMLElement;
    coilBtn?.classList.toggle("live", mem![sb + program.rungs[ri].coil] !== 0);
  });
  document.querySelectorAll<HTMLElement>("[data-pad]").forEach(p => {
    p.classList.toggle("on", mem![sb + 16 + Number(p.dataset.pad)] !== 0);
  });
  $("scans").textContent = "scans: " + scanCount;
}
function varOptions(sel: number, from: number, to: number): string {
  let s = "";
  for (let v = from; v < to; v++) s += `<option value="${v}" ${v===sel?"selected":""}>${varName(v)}${v<8?" · "+INPUTS[v].split(" ").slice(1).join(" "):v>=16&&v<22?" · "+OUTPUTS[v-16].split(" ").slice(1).join(" "):""}</option>`;
  return s;
}
function renderInspector() {
  const host = $("inspector");
  const r = program.rungs[selected.r];
  if (!r) { host.innerHTML = "<p>Elegí un elemento o una bobina.</p>"; return; }
  if (selected.b < 0) {
    host.innerHTML = `<h3>Bobina rung ${selected.r + 1}</h3>
      <label>Salida <select id="ins-coil">${varOptions(r.coil, 8, 22)}</select></label>
      <label>Tipo <select id="ins-coilkind">
        <option value="0" ${r.coilKind===0?"selected":""}>Normal ( )</option>
        <option value="1" ${r.coilKind===1?"selected":""}>SET (S)</option>
        <option value="2" ${r.coilKind===2?"selected":""}>RESET (R)</option></select></label>
      <div class="row"><button id="ins-addbranch" ${r.branches.length>=MAX_BRANCHES?"disabled":""}>+ Rama paralelo</button>
      <button id="ins-delrung">Borrar rung</button></div>`;
    ($("ins-coil") as HTMLSelectElement).onchange = e => { r.coil = Number((e.target as HTMLSelectElement).value); render(); };
    ($("ins-coilkind") as HTMLSelectElement).onchange = e => { r.coilKind = Number((e.target as HTMLSelectElement).value) as 0|1|2; render(); };
    $("ins-addbranch").onclick = () => { r.branches.push([el(1, 0)]); render(); };
    $("ins-delrung").onclick = () => { program.rungs.splice(selected.r, 1); selected = {r:0,b:0,e:0}; render(); };
    return;
  }
  const e = r.branches[selected.b]?.[selected.e];
  if (!e) { host.innerHTML = "<p>Elegí un elemento.</p>"; return; }
  host.innerHTML = `<h3>${KIND_NAMES[e.kind]}</h3>
    <label>Tipo <select id="ins-kind">${Object.entries(KIND_NAMES).map(([k,n])=>`<option value="${k}" ${Number(k)===e.kind?"selected":""}>${n}</option>`).join("")}</select></label>
    ${e.kind<=2?`<label>Variable <select id="ins-var">${varOptions(e.v,0,22)}</select></label>`:""}
    ${e.kind===3||e.kind===4?`<label>Preset ms <input id="ins-preset" type="number" min="10" max="4000" step="10" value="${e.preset}"></label>`:""}
    ${e.kind===5?`<label>Cuenta hasta <input id="ins-preset" type="number" min="1" max="64" value="${e.preset}"></label>
      <label>Reset con <select id="ins-aux">${varOptions(e.aux,0,16)}</select></label>`:""}
    <div class="row"><button id="ins-add" ${r.branches[selected.b].length>=MAX_ELEMS?"disabled":""}>+ Elemento serie</button>
    <button id="ins-del">Borrar elemento</button></div>
    <p class="hint">TON/TOF/CTU y flancos actúan sobre la corriente que les llega por la rama: ponelos después de un contacto.</p>`;
  ($("ins-kind") as HTMLSelectElement).onchange = ev => {
    e.kind = Number((ev.target as HTMLSelectElement).value) as ElemKind;
    if ((e.kind===3||e.kind===4) && !e.preset) e.preset = 200;
    if (e.kind===5 && !e.preset) e.preset = 4;
    render();
  };
  const v = $("ins-var") as HTMLSelectElement | null;
  if (v) v.onchange = () => { e.v = Number(v.value); render(); };
  const p = $("ins-preset") as HTMLInputElement | null;
  if (p) p.onchange = () => { e.preset = Math.max(1, Number(p.value) || 1); render(); };
  const a = $("ins-aux") as HTMLSelectElement | null;
  if (a) a.onchange = () => { e.aux = Number(a.value); render(); };
  $("ins-add").onclick = () => { r.branches[selected.b].splice(selected.e + 1, 0, el(1, 0)); selected.e++; render(); };
  $("ins-del").onclick = () => { r.branches[selected.b].splice(selected.e, 1); if (!r.branches[selected.b].length && r.branches.length>1) r.branches.splice(selected.b,1); selected.e = 0; render(); };
}
// ---------- Guardar / compartir ----------
const encode = (p: Program) => btoa(unescape(encodeURIComponent(JSON.stringify(p)))).replaceAll("+","-").replaceAll("/","_").replaceAll("=","");
const decode = (s: string): Program => JSON.parse(decodeURIComponent(escape(atob(s.replaceAll("-","+").replaceAll("_","/")))));
function loadProgram(p: Program) {
  program = p; selected = { r: 0, b: 0, e: 0 };
  wasm?.reset_state(); prevQ = [0,0,0,0,0,0]; render();
}
function toast(msg: string) { $("toast").textContent = msg; setTimeout(() => $("toast").textContent = "", 3200); }
// ---------- Retos ----------
const CHALLENGES = [
  { t: "Armá el compás usando solo dos temporizadores (y ningún contador).", check: () => {
      const kinds = program.rungs.flatMap(r => r.branches.flat().map(e => e.kind));
      return kinds.filter(k => k===3||k===4).length <= 2 && !kinds.includes(5) &&
        program.rungs.some(r=>r.coil===16) && program.rungs.some(r=>r.coil===17); } },
  { t: "Que las luces se enciendan con SET y se apaguen con RESET.", check: () =>
      program.rungs.some(r=>r.coil===21&&r.coilKind===1) && program.rungs.some(r=>r.coil===21&&r.coilKind===2) },
  { t: "Un contador CTU que dispare la nota cada 4 semicorcheas.", check: () =>
      program.rungs.some(r=>r.coil===20 && r.branches.flat().some(e=>e.kind===5&&e.preset===4)) },
  { t: "Bajo solo cuando el interruptor I5 está apagado (contacto NC).", check: () =>
      program.rungs.some(r=>r.coil===19 && r.branches.flat().some(e=>e.kind===2&&e.v===5)) },
];
// ---------- Arranque ----------
async function main() {
  const steps = $("steps");
  for (let i = 0; i < 16; i++) { const s = document.createElement("span"); s.className = "step" + (i%4===0?" beat":""); steps.appendChild(s); }
  const pads = $("pads");
  OUTPUTS.forEach((o, i) => { const d = document.createElement("div"); d.className = "pad"; d.dataset.pad = String(i); d.innerHTML = `<b>${o.split(" ")[0]}</b><span>${o.split(" ").slice(1).join(" ")}</span>`; pads.appendChild(d); });
  const ex = $("examples");
  EXAMPLES.forEach((p, i) => { const b = document.createElement("button"); b.textContent = p.name; b.onclick = () => { loadProgram(structuredClone(EXAMPLES[i])); toast("Ejemplo cargado: " + p.name); }; ex.appendChild(b); });
  const ch = $("challenges");
  CHALLENGES.forEach((c, i) => {
    const d = document.createElement("div"); d.className = "challenge";
    d.innerHTML = `<p>${i+1}. ${c.t}</p><button>Comprobar</button> <span></span>`;
    (d.querySelector("button") as HTMLButtonElement).onclick = () => {
      const ok = c.check();
      (d.querySelector("span") as HTMLElement).textContent = ok ? "✔ ¡Logrado!" : "Todavía no…";
    };
    ch.appendChild(d);
  });
  if (location.hash.startsWith("#p=")) { try { program = decode(location.hash.slice(3)); } catch {} }
  else { const saved = localStorage.getItem("ladderbeat"); if (saved) { try { program = JSON.parse(saved); } catch {} } }
  await initWasm();
  render();
  requestAnimationFrame(tick);
  $("play").onclick = () => setPlaying(!playing);
  $("bpm").oninput = e => { program.bpm = Number((e.target as HTMLInputElement).value); $("bpmval").textContent = program.bpm + " BPM"; };
  $("progname").onchange = e => { program.name = (e.target as HTMLInputElement).value; };
  $("vol").oninput = e => { if (master) master.gain.value = Number((e.target as HTMLInputElement).value); };
  const mb = $("manual");
  mb.onpointerdown = () => { manual = true; mb.classList.add("on"); };
  mb.onpointerup = mb.onpointerleave = () => { manual = false; mb.classList.remove("on"); };
  $("toggle").onclick = () => { toggle = !toggle; $("toggle").classList.toggle("on", toggle); $("toggle").textContent = "I5 interruptor: " + (toggle ? "ON" : "OFF"); };
  $("addrung").onclick = () => { if (program.rungs.length < MAX_RUNGS) { program.rungs.push(rung(18, [[el(1, 0)]])); selected = { r: program.rungs.length-1, b: 0, e: 0 }; render(); } };
  $("save").onclick = () => { localStorage.setItem("ladderbeat", JSON.stringify(program)); toast("Guardado en este navegador."); };
  $("share").onclick = async () => {
    const url = location.origin + location.pathname + "#p=" + encode(program);
    history.replaceState(null, "", url);
    try { await navigator.clipboard.writeText(url); toast("Enlace copiado: tu programa viaja dentro del link."); }
    catch { toast("Enlace listo en la barra de direcciones."); }
  };
  $("export").onclick = () => {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(program, null, 2)], { type: "application/json" }));
    a.download = (program.name || "ladderbeat").replaceAll(" ", "-") + ".json"; a.click();
  };
  $("importfile").onchange = async e => {
    const f = (e.target as HTMLInputElement).files?.[0]; if (!f) return;
    try { loadProgram(JSON.parse(await f.text())); toast("Programa importado."); } catch { toast("Ese archivo no es un programa válido."); }
  };
  $("reset").onclick = () => { wasm?.reset_state(); prevQ = [0,0,0,0,0,0]; paintState(); toast("Memorias y contadores a cero."); };
}
main();
