// Modelo puro de Sinapsis: sin DOM, sin red. Todo esto se puede testear con Node.

export const STATUSES = ['inbox', 'activa', 'archivada'];

export function uid() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `n-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

/** Minúsculas y sin acentos, para buscar y comparar títulos. */
export function normalize(text = '') {
  return String(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

export function parseTags(input) {
  const raw = Array.isArray(input) ? input : String(input ?? '').split(/[,\n]/);
  const seen = new Set();
  const out = [];
  for (const item of raw) {
    const tag = String(item).trim().replace(/^#+/, '').replace(/\s+/g, '-').toLowerCase();
    if (tag && !seen.has(tag)) { seen.add(tag); out.push(tag); }
  }
  return out.slice(0, 12);
}

export function createNote({ title = '', body = '', tags = [], status = 'inbox' } = {}, now = Date.now()) {
  return {
    id: uid(),
    title: String(title).trim() || 'Sin título',
    body: String(body ?? ''),
    tags: parseTags(tags),
    status: STATUSES.includes(status) ? status : 'inbox',
    createdAt: now,
    updatedAt: now,
    review: { intervalDays: 0, reps: 0, lapses: 0, dueAt: now, lastReviewedAt: null },
  };
}

/** Títulos enlazados con [[Título]] (acepta [[Título|alias]]). */
export function parseWikiLinks(body = '') {
  const out = [];
  const seen = new Set();
  for (const m of String(body).matchAll(/\[\[([^\]|]+)(?:\|[^\]]*)?\]\]/g)) {
    const title = m[1].trim();
    const key = normalize(title);
    if (title && !seen.has(key)) { seen.add(key); out.push(title); }
  }
  return out;
}

/**
 * Índice de enlaces: salientes, entrantes (backlinks) y enlaces rotos.
 * Un enlace apunta a la nota cuyo título coincide (sin acentos ni mayúsculas).
 */
export function buildLinkIndex(notes) {
  const byTitle = new Map();
  for (const n of notes) {
    const key = normalize(n.title);
    if (key && !byTitle.has(key)) byTitle.set(key, n.id);
  }
  const outgoing = new Map(notes.map((n) => [n.id, []]));
  const backlinks = new Map(notes.map((n) => [n.id, []]));
  const broken = new Map(notes.map((n) => [n.id, []]));
  let totalLinks = 0;
  for (const n of notes) {
    for (const title of parseWikiLinks(n.body)) {
      const targetId = byTitle.get(normalize(title));
      if (targetId && targetId !== n.id) {
        if (!outgoing.get(n.id).includes(targetId)) {
          outgoing.get(n.id).push(targetId);
          backlinks.get(targetId).push(n.id);
          totalLinks += 1;
        }
      } else if (!targetId) {
        broken.get(n.id).push(title);
      }
    }
  }
  return { outgoing, backlinks, broken, totalLinks };
}

/**
 * Búsqueda de texto completo con ranking.
 * Todos los términos tienen que aparecer (título, etiquetas o cuerpo).
 * Pesa más el título, después las etiquetas, después el cuerpo.
 */
export function searchNotes(notes, query) {
  const terms = normalize(query).split(/\s+/).filter(Boolean);
  if (!terms.length) return notes.map((note) => ({ note, score: 0, snippet: '' }));
  const results = [];
  for (const note of notes) {
    const title = normalize(note.title);
    const tags = normalize(note.tags.join(' '));
    const body = normalize(note.body);
    let score = 0;
    let ok = true;
    for (const term of terms) {
      let termScore = 0;
      if (title === term) termScore += 40;
      else if (title.startsWith(term)) termScore += 24;
      else if (title.includes(term)) termScore += 16;
      if (tags.split(/\s+/).includes(term)) termScore += 12;
      else if (tags.includes(term)) termScore += 6;
      const hits = body.split(term).length - 1;
      if (hits) termScore += Math.min(hits, 5) * 3;
      if (!termScore) { ok = false; break; }
      score += termScore;
    }
    if (!ok) continue;
    // Fragmento alrededor de la primera aparición en el cuerpo original.
    const idx = normalize(note.body).indexOf(terms[0]);
    const snippet = idx >= 0
      ? note.body.slice(Math.max(0, idx - 40), idx + 90).replace(/\s+/g, ' ').trim()
      : note.body.slice(0, 110).replace(/\s+/g, ' ').trim();
    results.push({ note, score, snippet });
  }
  return results.sort((a, b) => b.score - a.score || b.note.updatedAt - a.note.updatedAt);
}

function dayKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

/** Días seguidos capturando notas, contando hoy o (si hoy todavía no) ayer. */
export function captureStreak(notes, now = Date.now()) {
  const days = new Set(notes.map((n) => dayKey(n.createdAt)));
  const cursor = new Date(now);
  if (!days.has(dayKey(cursor.getTime()))) cursor.setDate(cursor.getDate() - 1);
  let streak = 0;
  while (days.has(dayKey(cursor.getTime()))) {
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

export function computeStats(notes, now = Date.now()) {
  const { outgoing, backlinks, totalLinks } = buildLinkIndex(notes);
  const orphans = notes.filter(
    (n) => n.status !== 'archivada' && outgoing.get(n.id).length === 0 && backlinks.get(n.id).length === 0,
  ).length;
  return {
    total: notes.length,
    inbox: notes.filter((n) => n.status === 'inbox').length,
    activas: notes.filter((n) => n.status === 'activa').length,
    archivadas: notes.filter((n) => n.status === 'archivada').length,
    links: totalLinks,
    orphans,
    tags: new Set(notes.flatMap((n) => n.tags)).size,
    streak: captureStreak(notes, now),
    due: reviewQueue(notes, now).length,
  };
}

// --- Repaso espaciado -------------------------------------------------------
// Intervalos crecientes según cómo te fue. Simple a propósito: se entiende,
// se puede ajustar y no hace falta ninguna librería.

const DAY = 24 * 60 * 60 * 1000;

export function nextIntervalDays(currentDays, grade) {
  const d = Math.max(0, Number(currentDays) || 0);
  let next;
  switch (grade) {
    case 'otra-vez': next = 0; break;
    case 'dificil': next = d === 0 ? 1 : Math.max(d + 1, Math.round(d * 1.2)); break;
    case 'bien': next = d === 0 ? 2 : d === 1 ? 4 : Math.round(d * 2.2); break;
    case 'facil': next = d === 0 ? 4 : Math.round(d * 3) + 1; break;
    default: throw new Error(`Grado de repaso desconocido: ${grade}`);
  }
  return Math.min(next, 365);
}

/** Devuelve una copia de la nota con el repaso actualizado. */
export function gradeReview(note, grade, now = Date.now()) {
  const intervalDays = nextIntervalDays(note.review?.intervalDays ?? 0, grade);
  return {
    ...note,
    review: {
      intervalDays,
      reps: (note.review?.reps ?? 0) + (grade === 'otra-vez' ? 0 : 1),
      lapses: (note.review?.lapses ?? 0) + (grade === 'otra-vez' ? 1 : 0),
      // "Otra vez" vuelve en 10 minutos, en la misma sesión si seguís.
      dueAt: grade === 'otra-vez' ? now + 10 * 60 * 1000 : now + intervalDays * DAY,
      lastReviewedAt: now,
    },
  };
}

/** Notas activas que toca repasar, las más atrasadas primero. */
export function reviewQueue(notes, now = Date.now()) {
  return notes
    .filter((n) => n.status === 'activa' && (n.review?.dueAt ?? 0) <= now)
    .sort((a, b) => (a.review?.dueAt ?? 0) - (b.review?.dueAt ?? 0));
}

// --- Markdown seguro ----------------------------------------------------------

function escapeHtml(text) {
  return String(text)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Markdown básico y seguro: primero se escapa TODO el HTML y recién después
 * se aplican los formatos. Nada de lo que escribas puede inyectar código.
 * Soporta # títulos, **negrita**, *cursiva*, `código`, listas con -,
 * > cita, [texto](https://…) y [[Enlaces internos]].
 */
export function renderMarkdown(body = '') {
  const lines = escapeHtml(body).split('\n');
  const html = [];
  let inList = false;
  const inline = (s) => s
    .replace(/\[\[([^\]|]+)(?:\|([^\]]*))?\]\]/g,
      (_, title, alias) => `<button type="button" class="wikilink" data-wikilink="${title.trim()}">${(alias || title).trim()}</button>`)
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)/g,
      '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*([^*\n]+)\*/g, '$1<em>$2</em>')
    .replace(/`([^`]+)`/g, '<code>$1</code>');
  for (const line of lines) {
    const item = line.match(/^\s*[-*]\s+(.*)$/);
    if (item) {
      if (!inList) { html.push('<ul>'); inList = true; }
      html.push(`<li>${inline(item[1])}</li>`);
      continue;
    }
    if (inList) { html.push('</ul>'); inList = false; }
    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) html.push(`<h${heading[1].length + 2}>${inline(heading[2])}</h${heading[1].length + 2}>`);
    else if (/^&gt;\s?/.test(line)) html.push(`<blockquote>${inline(line.replace(/^&gt;\s?/, ''))}</blockquote>`);
    else if (line.trim()) html.push(`<p>${inline(line)}</p>`);
  }
  if (inList) html.push('</ul>');
  return html.join('\n');
}

// --- Exportar / importar ------------------------------------------------------

export function exportMarkdown(notes) {
  const parts = ['# Sinapsis — mis notas', ''];
  for (const n of [...notes].sort((a, b) => a.createdAt - b.createdAt)) {
    parts.push(`## ${n.title}`, '');
    if (n.tags.length) parts.push(`Etiquetas: ${n.tags.map((t) => `#${t}`).join(' ')}`, '');
    parts.push(n.body || '_(sin cuerpo)_', '', '---', '');
  }
  return parts.join('\n');
}

/** Valida y sanea un JSON importado. Lanza Error si no tiene la forma esperada. */
export function validateImport(data) {
  const list = Array.isArray(data) ? data : data?.notes;
  if (!Array.isArray(list)) throw new Error('El archivo no contiene una lista de notas.');
  return list.map((raw, i) => {
    if (!raw || typeof raw !== 'object' || typeof raw.title !== 'string') {
      throw new Error(`La nota número ${i + 1} no tiene título válido.`);
    }
    const now = Date.now();
    const note = createNote({
      title: raw.title,
      body: typeof raw.body === 'string' ? raw.body : '',
      tags: parseTags(raw.tags ?? []),
      status: raw.status,
    }, Number.isFinite(raw.createdAt) ? raw.createdAt : now);
    if (typeof raw.id === 'string' && raw.id) note.id = raw.id;
    note.updatedAt = Number.isFinite(raw.updatedAt) ? raw.updatedAt : note.createdAt;
    if (raw.review && typeof raw.review === 'object') {
      note.review = {
        intervalDays: Math.max(0, Number(raw.review.intervalDays) || 0),
        reps: Math.max(0, Number(raw.review.reps) || 0),
        lapses: Math.max(0, Number(raw.review.lapses) || 0),
        dueAt: Number.isFinite(raw.review.dueAt) ? raw.review.dueAt : now,
        lastReviewedAt: Number.isFinite(raw.review.lastReviewedAt) ? raw.review.lastReviewedAt : null,
      };
    }
    return note;
  });
}

// --- Notas de ejemplo (genéricas, editables y borrables) ---------------------

export function seedNotes(now = Date.now()) {
  const mk = (title, body, tags, status, daysAgo) =>
    createNote({ title, body, tags, status }, now - daysAgo * DAY);
  return [
    mk('Bienvenida a Sinapsis',
      'Esto es un **segundo cerebro** de ejemplo. Todo lo que ves se puede editar o borrar.\n\n' +
      'La idea: capturar rápido, conectar notas con [[Enlaces entre notas]] y repasar de vez en cuando para no olvidar.\n\n' +
      '- Capturá en el inbox sin pensar\n- Después conectá y etiquetá\n- Repasá lo que toca hoy',
      ['ejemplo', 'inicio'], 'activa', 2),
    mk('Enlaces entre notas',
      'Escribí [[Bienvenida a Sinapsis]] en cualquier nota y queda conectada.\n\n' +
      'Abajo del editor aparecen los *backlinks*: qué notas apuntan a esta. ' +
      'En la vista de grafo se ven todas las conexiones juntas.\n\n' +
      'También sirve para armar temas: [[Ideas para aprender]] junta varias notas.',
      ['ejemplo', 'enlaces'], 'activa', 2),
    mk('Ideas para aprender',
      'Temas que quiero mirar con calma (ejemplo):\n\n' +
      '- Cómo funciona el [[Repaso espaciado]]\n- Tomar notas con mis palabras\n- Una cosa por nota, título claro',
      ['ejemplo', 'aprender'], 'activa', 1),
    mk('Repaso espaciado',
      'Repasar justo antes de olvidar. Si te acordás fácil, el intervalo crece; ' +
      'si no, vuelve pronto.\n\nEn Sinapsis la cola de repaso junta las notas activas que tocan hoy. ' +
      'Relacionado: [[Ideas para aprender]].',
      ['ejemplo', 'aprender', 'memoria'], 'activa', 1),
    mk('Ejemplo en el inbox',
      'Esto cayó en la captura rápida y todavía no lo procesé. ' +
      'Desde el filtro Inbox lo paso a activa cuando lo ordeno.',
      ['ejemplo'], 'inbox', 0),
  ];
}
