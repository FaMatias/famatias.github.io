<script>
  import Graph from './lib/Graph.svelte';
  import {
    createNote, buildLinkIndex, searchNotes, computeStats, reviewQueue,
    gradeReview, renderMarkdown, exportMarkdown, validateImport,
    parseTags, normalize, seedNotes,
  } from './lib/model.js';

  const STORAGE_KEY = 'sinapsis-notas-v1';

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw === null) return seedNotes(); // primera vez: ejemplos genéricos
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? validateImport(parsed) : [];
    } catch {
      return [];
    }
  }

  let notes = $state(load());
  let view = $state('notas'); // notas | grafo | repaso
  let selectedId = $state(null);
  let query = $state('');
  let statusFilter = $state('todas'); // todas | inbox | activa | archivada
  let tagFilter = $state('');
  let captureText = $state('');
  let showPreview = $state(true);
  let message = $state('');
  let confirmWipe = $state(false);
  let reviewRevealed = $state(false);
  let searchEl = $state(null);
  let captureEl = $state(null);
  let fileEl = $state(null);

  // Guardado local: solo en este navegador, sin servidor.
  $effect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(notes)); } catch { /* almacenamiento lleno: la app sigue */ }
  });

  let index = $derived(buildLinkIndex(notes));
  let stats = $derived(computeStats(notes));
  let allTags = $derived([...new Set(notes.flatMap((n) => n.tags))].sort());
  let selected = $derived(notes.find((n) => n.id === selectedId) ?? null);
  let queue = $derived(reviewQueue(notes));
  let reviewCurrent = $derived(queue[0] ?? null);

  let visible = $derived.by(() => {
    let list = notes;
    if (statusFilter !== 'todas') list = list.filter((n) => n.status === statusFilter);
    if (tagFilter) list = list.filter((n) => n.tags.includes(tagFilter));
    const found = searchNotes(list, query);
    return query.trim()
      ? found
      : found.sort((a, b) => b.note.updatedAt - a.note.updatedAt);
  });

  function flash(text) {
    message = text;
    setTimeout(() => { if (message === text) message = ''; }, 4000);
  }

  function capture() {
    const text = captureText.trim();
    if (!text) return;
    const [first, ...rest] = text.split('\n');
    const note = createNote({
      title: first.slice(0, 90),
      body: rest.join('\n').trim() || text,
      status: 'inbox',
    });
    notes = [note, ...notes];
    captureText = '';
    flash('Guardado en el inbox. Procesalo cuando quieras.');
  }

  function newNote() {
    const note = createNote({ title: 'Nota nueva', body: '', status: 'activa' });
    notes = [note, ...notes];
    selectedId = note.id;
    view = 'notas';
  }

  function updateSelected(patch) {
    if (!selected) return;
    notes = notes.map((n) => (n.id === selected.id ? { ...n, ...patch, updatedAt: Date.now() } : n));
  }

  function deleteSelected() {
    if (!selected) return;
    if (!confirm(`¿Borrar «${selected.title}»? No se puede deshacer.`)) return;
    notes = notes.filter((n) => n.id !== selected.id);
    selectedId = null;
    flash('Nota borrada.');
  }

  function openByTitle(title) {
    const target = notes.find((n) => normalize(n.title) === normalize(title));
    if (target) { selectedId = target.id; view = 'notas'; return; }
    // Enlace roto: ofrecer crear la nota destino, como en los wikis.
    if (confirm(`«${title}» todavía no existe. ¿La creo?`)) {
      const note = createNote({ title, body: '', status: 'activa' });
      notes = [note, ...notes];
      selectedId = note.id;
      view = 'notas';
    }
  }

  function onPreviewClick(ev) {
    const btn = ev.target.closest('[data-wikilink]');
    if (btn) openByTitle(btn.dataset.wikilink);
  }

  function grade(gradeName) {
    if (!reviewCurrent) return;
    const updated = gradeReview(reviewCurrent, gradeName);
    notes = notes.map((n) => (n.id === updated.id ? updated : n));
    reviewRevealed = false;
    const days = updated.review.intervalDays;
    flash(gradeName === 'otra-vez'
      ? 'Vuelve en 10 minutos.'
      : `Listo: vuelve en ${days} ${days === 1 ? 'día' : 'días'}.`);
  }

  function download(filename, content, type) {
    const url = URL.createObjectURL(new Blob([content], { type }));
    const a = document.createElement('a');
    a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  }

  function exportJson() {
    download('sinapsis-notas.json', JSON.stringify({ app: 'sinapsis', version: 1, notes }, null, 2), 'application/json');
  }
  function exportMd() {
    download('sinapsis-notas.md', exportMarkdown(notes), 'text/markdown');
  }

  async function importFile(ev) {
    const file = ev.target.files?.[0];
    ev.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      if (file.name.toLowerCase().endsWith('.md') || file.name.toLowerCase().endsWith('.markdown')) {
        const title = (text.match(/^#\s+(.+)$/m)?.[1] ?? file.name.replace(/\.[^.]+$/, '')).trim();
        const note = createNote({ title, body: text, status: 'inbox' });
        notes = [note, ...notes];
        flash(`Markdown importado al inbox: «${title}».`);
      } else {
        const imported = validateImport(JSON.parse(text));
        const known = new Set(notes.map((n) => n.id));
        const fresh = imported.filter((n) => !known.has(n.id));
        notes = [...fresh, ...notes];
        flash(`Importadas ${fresh.length} notas (${imported.length - fresh.length} ya estaban).`);
      }
    } catch (err) {
      flash(`No pude importar: ${err.message}`);
    }
  }

  function wipeAll() {
    notes = [];
    selectedId = null;
    confirmWipe = false;
    flash('Todo borrado. Este navegador ya no guarda ninguna nota.');
  }

  function restoreExamples() {
    notes = [...seedNotes(), ...notes];
    flash('Ejemplos restaurados. Se pueden editar o borrar como cualquier nota.');
  }

  function fmtDate(ts) {
    return new Date(ts).toLocaleDateString('es', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  function onKeydown(ev) {
    const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName ?? '')
      || document.activeElement?.isContentEditable;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'k') {
      ev.preventDefault(); view = 'notas'; searchEl?.focus(); searchEl?.select();
      return;
    }
    if (typing) return;
    if (ev.key === '/') { ev.preventDefault(); view = 'notas'; searchEl?.focus(); }
    else if (ev.key.toLowerCase() === 'n') { ev.preventDefault(); newNote(); }
    else if (ev.key.toLowerCase() === 'c') { ev.preventDefault(); captureEl?.focus(); }
    else if (ev.key.toLowerCase() === 'g') view = 'grafo';
    else if (ev.key.toLowerCase() === 'r') view = 'repaso';
    else if (ev.key === 'Escape') { selectedId = null; confirmWipe = false; }
  }
</script>

<svelte:window onkeydown={onKeydown} />

<a class="skip" href="#contenido">Saltar al contenido</a>

<header>
  <div class="brand">
    <svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="10" cy="26" r="5"/><circle cx="28" cy="10" r="5"/><circle cx="30" cy="30" r="4"/><path d="M14 22 L24 14 M14 27 L26 29 M28 15 L29 26"/></svg>
    <div>
      <h1>Sinapsis</h1>
      <p>Segundo cerebro · tus notas quedan en este navegador</p>
    </div>
  </div>
  <nav aria-label="Vistas">
    <button class={{active: view === 'notas'}} onclick={() => (view = 'notas')}>Notas</button>
    <button class={{active: view === 'grafo'}} onclick={() => (view = 'grafo')}>Grafo</button>
    <button class={{active: view === 'repaso'}} onclick={() => (view = 'repaso')}>
      Repaso{#if stats.due} <span class="badge">{stats.due}</span>{/if}
    </button>
  </nav>
</header>

<section class="capture" aria-label="Captura rápida">
  <label class="sr" for="captura">Captura rápida al inbox</label>
  <input id="captura" bind:this={captureEl} bind:value={captureText}
    placeholder="Capturá una idea y Enter… cae en el inbox, la ordenás después"
    onkeydown={(ev) => { if (ev.key === 'Enter') capture(); }} />
  <button class="primary" onclick={capture}>Capturar</button>
  <button onclick={newNote}>+ Nota</button>
</section>

<section class="stats" aria-label="Estadísticas">
  <span><strong>{stats.total}</strong> notas</span>
  <span><strong>{stats.links}</strong> enlaces</span>
  <span><strong>{stats.orphans}</strong> huérfanas</span>
  <span><strong>{stats.inbox}</strong> en inbox</span>
  <span><strong>{stats.due}</strong> para repasar</span>
  <span title="Días seguidos capturando">🔥 <strong>{stats.streak}</strong> {stats.streak === 1 ? 'día' : 'días'} de racha</span>
</section>

{#if message}<p class="flash" role="status">{message}</p>{/if}

<main id="contenido">
  {#if view === 'grafo'}
    <section class="panel" aria-label="Grafo de conexiones">
      <h2>Grafo de conexiones</h2>
      <Graph {notes} outgoing={index.outgoing} backlinks={index.backlinks}
        {selectedId} onselect={(id) => { selectedId = id; view = 'notas'; }} />
    </section>

  {:else if view === 'repaso'}
    <section class="panel review" aria-label="Repaso espaciado">
      <h2>Repaso de hoy</h2>
      {#if reviewCurrent}
        <p class="muted">Quedan {queue.length} {queue.length === 1 ? 'nota' : 'notas'}. Primero intentá recordar, después mirá.</p>
        <article class="card">
          <h3>{reviewCurrent.title}</h3>
          {#if reviewCurrent.tags.length}
            <p class="tags">{#each reviewCurrent.tags as t}<span>#{t}</span>{/each}</p>
          {/if}
          {#if reviewRevealed}
            <!-- renderMarkdown escapa todo el HTML antes de formatear -->
            <div class="preview" onclick={onPreviewClick} role="presentation">{@html renderMarkdown(reviewCurrent.body)}</div>
          {:else}
            <button class="primary" onclick={() => (reviewRevealed = true)}>Mostrar contenido</button>
          {/if}
        </article>
        {#if reviewRevealed}
          <div class="grades" role="group" aria-label="¿Cómo te fue?">
            <button onclick={() => grade('otra-vez')}>Otra vez<small>10 min</small></button>
            <button onclick={() => grade('dificil')}>Difícil<small>pronto</small></button>
            <button onclick={() => grade('bien')}>Bien<small>intervalo crece</small></button>
            <button onclick={() => grade('facil')}>Fácil<small>mucho después</small></button>
          </div>
        {/if}
      {:else}
        <p>🎉 Nada para repasar ahora. Las notas activas vuelven solas cuando toca.</p>
        <p class="muted">Tip: las del inbox no entran al repaso hasta que las pasás a activas.</p>
      {/if}
    </section>

  {:else}
    <div class="layout">
      <section class="panel list-panel" aria-label="Lista de notas">
        <label class="sr" for="buscador">Buscar en todas las notas</label>
        <input id="buscador" bind:this={searchEl} bind:value={query} type="search"
          placeholder="Buscar… (Ctrl+K)" />
        <div class="filters" role="group" aria-label="Filtrar por estado">
          {#each [['todas', 'Todas'], ['inbox', `Inbox (${stats.inbox})`], ['activa', 'Activas'], ['archivada', 'Archivadas']] as [value, label]}
            <button class={{active: statusFilter === value}} onclick={() => (statusFilter = value)}>{label}</button>
          {/each}
        </div>
        {#if allTags.length}
          <div class="filters" role="group" aria-label="Filtrar por etiqueta">
            <button class={{active: !tagFilter}} onclick={() => (tagFilter = '')}>Sin etiqueta</button>
            {#each allTags as t}
              <button class={{active: tagFilter === t}} onclick={() => (tagFilter = tagFilter === t ? '' : t)}>#{t}</button>
            {/each}
          </div>
        {/if}

        {#if visible.length === 0}
          <p class="muted">
            {#if notes.length === 0}
              No hay notas. Capturá la primera arriba, o
              <button class="link" onclick={restoreExamples}>restaurá los ejemplos</button>.
            {:else}
              Nada coincide con ese filtro/búsqueda.
            {/if}
          </p>
        {:else}
          <ul class="note-list">
            {#each visible as { note, score, snippet } (note.id)}
              <li>
                <button class={['note-item', { selected: note.id === selectedId }]}
                  onclick={() => (selectedId = note.id)}>
                  <span class="note-title">{note.title}</span>
                  <span class="note-meta">
                    {note.status} · {fmtDate(note.updatedAt)}
                    {#if query.trim() && score}· relevancia {score}{/if}
                  </span>
                  {#if snippet}<span class="note-snippet">{snippet}</span>{/if}
                  {#if note.tags.length}
                    <span class="tags">{#each note.tags as t}<span>#{t}</span>{/each}</span>
                  {/if}
                </button>
              </li>
            {/each}
          </ul>
        {/if}
      </section>

      <section class="panel editor" aria-label="Editor de nota">
        {#if selected}
          <label class="sr" for="titulo">Título</label>
          <input id="titulo" class="title-input" value={selected.title}
            oninput={(ev) => updateSelected({ title: ev.currentTarget.value })} />
          <div class="editor-row">
            <label>Estado
              <select value={selected.status} onchange={(ev) => updateSelected({ status: ev.currentTarget.value })}>
                <option value="inbox">Inbox</option>
                <option value="activa">Activa</option>
                <option value="archivada">Archivada</option>
              </select>
            </label>
            <label class="grow">Etiquetas (separadas por coma)
              <input value={selected.tags.join(', ')} placeholder="aprender, ideas"
                onchange={(ev) => updateSelected({ tags: parseTags(ev.currentTarget.value) })} />
            </label>
            <label class="check">
              <input type="checkbox" bind:checked={showPreview} /> Vista previa
            </label>
          </div>
          <div class={['editor-split', { split: showPreview }]}>
            <label class="sr" for="cuerpo">Cuerpo de la nota, Markdown básico</label>
            <textarea id="cuerpo" rows="14" value={selected.body}
              placeholder={'Escribí acá. Conectá con [[Otra nota]], **negrita**, # títulos, - listas…'}
              oninput={(ev) => updateSelected({ body: ev.currentTarget.value })}></textarea>
            {#if showPreview}
              <!-- renderMarkdown escapa todo el HTML antes de formatear -->
              <div class="preview" aria-label="Vista previa" onclick={onPreviewClick} role="presentation">
                {@html renderMarkdown(selected.body) || '<p class="muted">Nada para previsualizar todavía.</p>'}
              </div>
            {/if}
          </div>

          <div class="links-box">
            <div>
              <h3>Enlaza a</h3>
              {#if index.outgoing.get(selected.id)?.length}
                <ul>{#each index.outgoing.get(selected.id) as id}
                  {const target = $derived(notes.find((n) => n.id === id))}
                  <li><button class="link" onclick={() => (selectedId = id)}>{target?.title}</button></li>
                {/each}</ul>
              {:else}<p class="muted">Nada todavía. Probá con [[Título de otra nota]].</p>{/if}
              {#if index.broken.get(selected.id)?.length}
                <p class="muted">Enlaces sin nota destino:
                  {#each index.broken.get(selected.id) as title}
                    <button class="link broken" onclick={() => openByTitle(title)}>[[{title}]] crear</button>
                  {/each}
                </p>
              {/if}
            </div>
            <div>
              <h3>Backlinks (la enlazan)</h3>
              {#if index.backlinks.get(selected.id)?.length}
                <ul>{#each index.backlinks.get(selected.id) as id}
                  {const source = $derived(notes.find((n) => n.id === id))}
                  <li><button class="link" onclick={() => (selectedId = id)}>{source?.title}</button></li>
                {/each}</ul>
              {:else}<p class="muted">Ninguna nota apunta acá todavía.</p>{/if}
            </div>
          </div>

          <p class="muted small">
            Creada {fmtDate(selected.createdAt)} · repaso: intervalo {selected.review.intervalDays} días,
            {selected.review.reps} repasos, próximo {fmtDate(selected.review.dueAt)}
          </p>
          <button class="danger" onclick={deleteSelected}>Borrar esta nota</button>
        {:else}
          <p class="muted">Elegí una nota de la lista, capturá una idea arriba o creá una nueva con <kbd>N</kbd>.</p>
          <h2>Atajos</h2>
          <ul class="shortcuts">
            <li><kbd>Ctrl/⌘ + K</kbd> o <kbd>/</kbd> buscar</li>
            <li><kbd>C</kbd> captura rápida · <kbd>N</kbd> nota nueva</li>
            <li><kbd>G</kbd> grafo · <kbd>R</kbd> repaso · <kbd>Esc</kbd> cerrar</li>
          </ul>
        {/if}
      </section>
    </div>
  {/if}
</main>

<footer>
  <div class="footer-actions">
    <button onclick={exportJson}>Exportar JSON</button>
    <button onclick={exportMd}>Exportar Markdown</button>
    <button onclick={() => fileEl?.click()}>Importar JSON o Markdown</button>
    <input class="sr" type="file" accept=".json,.md,.markdown,application/json,text/markdown"
      bind:this={fileEl} onchange={importFile} aria-label="Archivo a importar" />
    <button class="danger" onclick={() => (confirmWipe = true)}>Borrar todo</button>
  </div>
  <p class="muted small">
    Privacidad: sin cuenta, sin servidor, sin rastreadores. Las notas viven en el
    almacenamiento local de este navegador; exportá un JSON como respaldo.
  </p>
</footer>

{#if confirmWipe}
  <div class="overlay" role="presentation" onclick={() => (confirmWipe = false)}>
    <div class="dialog" role="alertdialog" aria-modal="true" aria-labelledby="wipe-title" tabindex="-1"
      onclick={(ev) => ev.stopPropagation()} onkeydown={(ev) => { if (ev.key === 'Escape') confirmWipe = false; }}>
      <h2 id="wipe-title">¿Borrar todas las notas?</h2>
      <p>Se borran las {notes.length} notas guardadas en este navegador. No hay papelera ni forma de recuperarlas, salvo que tengas un JSON exportado.</p>
      <div class="dialog-actions">
        <button onclick={() => (confirmWipe = false)}>Cancelar</button>
        <button class="danger solid" onclick={wipeAll}>Sí, borrar todo</button>
      </div>
    </div>
  </div>
{/if}
