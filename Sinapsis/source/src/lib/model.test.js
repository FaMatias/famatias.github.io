import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  createNote, parseWikiLinks, buildLinkIndex, searchNotes, computeStats,
  captureStreak, nextIntervalDays, gradeReview, reviewQueue,
  renderMarkdown, exportMarkdown, validateImport, parseTags, seedNotes,
} from './model.js';

const DAY = 24 * 60 * 60 * 1000;
const now = new Date('2026-06-15T12:00:00').getTime();

function note(title, body = '', tags = [], status = 'activa', createdAt = now) {
  return createNote({ title, body, tags, status }, createdAt);
}

test('parseWikiLinks: títulos, alias y duplicados', () => {
  assert.deepEqual(parseWikiLinks('Ver [[Redes]] y [[Redes|la red]] y [[DNS]].'), ['Redes', 'DNS']);
  assert.deepEqual(parseWikiLinks('sin enlaces'), []);
});

test('backlinks: salientes, entrantes, rotos y autoenlace ignorado', () => {
  const a = note('Alpha', 'Apunta a [[Beta]] y a [[No existe]] y a [[Alpha]].');
  const b = note('Beta', 'Vuelve a [[alpha]] (sin mayúsculas).');
  const idx = buildLinkIndex([a, b]);
  assert.deepEqual(idx.outgoing.get(a.id), [b.id]);
  assert.deepEqual(idx.backlinks.get(a.id), [b.id]);
  assert.deepEqual(idx.backlinks.get(b.id), [a.id]);
  assert.deepEqual(idx.broken.get(a.id), ['No existe']);
  assert.equal(idx.totalLinks, 2);
});

test('búsqueda: ranking título > etiqueta > cuerpo, sin acentos, todos los términos', () => {
  const enTitulo = note('Memoria y repaso', 'texto cualquiera');
  const enEtiqueta = note('Otra cosa', 'texto cualquiera', ['memoria']);
  const enCuerpo = note('Distinta', 'la memoria memoria memoria importa');
  const sinMatch = note('Nada que ver', 'otro tema');
  const res = searchNotes([enCuerpo, sinMatch, enEtiqueta, enTitulo], 'memoria');
  assert.deepEqual(res.map((r) => r.note.title), ['Memoria y repaso', 'Otra cosa', 'Distinta']);
  // Sin acentos y con dos términos obligatorios.
  const res2 = searchNotes([enTitulo, enCuerpo], 'memoría repaso');
  assert.deepEqual(res2.map((r) => r.note.title), ['Memoria y repaso']);
  assert.ok(res[2].snippet.includes('memoria'));
});

test('repaso: intervalos crecientes según el grado', () => {
  assert.equal(nextIntervalDays(0, 'otra-vez'), 0);
  assert.equal(nextIntervalDays(0, 'dificil'), 1);
  assert.equal(nextIntervalDays(0, 'bien'), 2);
  assert.equal(nextIntervalDays(2, 'bien'), 4);
  assert.equal(nextIntervalDays(4, 'bien'), 9);
  assert.equal(nextIntervalDays(4, 'facil'), 13);
  assert.ok(nextIntervalDays(4, 'dificil') > 4);
  assert.equal(nextIntervalDays(300, 'facil'), 365); // tope
  assert.throws(() => nextIntervalDays(1, 'masomenos'));
});

test('repaso: calificar mueve el vencimiento y cuenta reps/lapsos', () => {
  const n = note('Repasable');
  const bien = gradeReview(n, 'bien', now);
  assert.equal(bien.review.intervalDays, 2);
  assert.equal(bien.review.dueAt, now + 2 * DAY);
  assert.equal(bien.review.reps, 1);
  const otra = gradeReview(bien, 'otra-vez', now);
  assert.equal(otra.review.intervalDays, 0);
  assert.equal(otra.review.lapses, 1);
  assert.ok(otra.review.dueAt > now && otra.review.dueAt < now + DAY);
});

test('cola de repaso: solo activas vencidas, más atrasadas primero', () => {
  const vencida = note('Vencida'); vencida.review.dueAt = now - 2 * DAY;
  const hoy = note('Hoy'); hoy.review.dueAt = now - 1000;
  const futura = note('Futura'); futura.review.dueAt = now + DAY;
  const enInbox = note('En inbox', '', [], 'inbox'); enInbox.review.dueAt = now - DAY;
  const archivada = note('Archivada', '', [], 'archivada'); archivada.review.dueAt = now - DAY;
  const cola = reviewQueue([hoy, futura, enInbox, vencida, archivada], now);
  assert.deepEqual(cola.map((n) => n.title), ['Vencida', 'Hoy']);
});

test('estadísticas: huérfanas, enlaces y racha de captura', () => {
  const a = note('A', '[[B]]', [], 'activa', now);
  const b = note('B', '', [], 'activa', now - DAY);
  const suelta = note('Suelta', '', [], 'activa', now - 2 * DAY);
  const stats = computeStats([a, b, suelta], now);
  assert.equal(stats.total, 3);
  assert.equal(stats.links, 1);
  assert.equal(stats.orphans, 1);
  assert.equal(stats.streak, 3);
  // Sin captura hoy, la racha cuenta hasta ayer; con hueco, se corta.
  assert.equal(captureStreak([b, suelta], now), 2);
  assert.equal(captureStreak([suelta], now), 0);
});

test('markdown seguro: HTML escapado, sin XSS, formatos básicos y wikilinks', () => {
  const html = renderMarkdown('# Título\n\n<script>alert(1)</script> y **negrita**\n\n- uno\n- dos\n\nVer [[Otra nota]] y [malo](javascript:alert(1)) y [bueno](https://example.com)');
  assert.ok(!html.includes('<script>'));
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('<strong>negrita</strong>'));
  assert.ok(html.includes('<li>uno</li>'));
  assert.ok(html.includes('data-wikilink="Otra nota"'));
  assert.ok(!html.includes('href="javascript:'));
  assert.ok(html.includes('href="https://example.com"'));
});

test('exportar Markdown e importar JSON con validación', () => {
  const a = note('Primera', 'Cuerpo con [[Segunda]].', ['tema']);
  const md = exportMarkdown([a]);
  assert.ok(md.includes('## Primera') && md.includes('#tema') && md.includes('[[Segunda]]'));

  const importadas = validateImport({ notes: [{ title: 'X', body: 'y', tags: 'a, b', status: 'activa' }] });
  assert.equal(importadas[0].title, 'X');
  assert.deepEqual(importadas[0].tags, ['a', 'b']);
  assert.throws(() => validateImport({ nope: true }));
  assert.throws(() => validateImport([{ body: 'sin título' }]));
});

test('parseTags y notas de ejemplo enlazadas', () => {
  assert.deepEqual(parseTags('#Redes, dns , Redes'), ['redes', 'dns']);
  const seeds = seedNotes(now);
  assert.ok(seeds.length >= 4);
  assert.ok(seeds.every((n) => n.tags.includes('ejemplo')));
  assert.ok(buildLinkIndex(seeds).totalLinks >= 4);
});
