<script>
  // Grafo de conexiones en SVG. Posiciones deterministas (espiral áurea):
  // las notas más conectadas quedan cerca del centro. Sin librerías.
  let { notes, outgoing, backlinks, selectedId, onselect } = $props();

  const W = 900;
  const H = 560;

  let layout = $derived.by(() => {
    const degree = (n) => (outgoing.get(n.id)?.length ?? 0) + (backlinks.get(n.id)?.length ?? 0);
    const ordered = [...notes].sort((a, b) => degree(b) - degree(a));
    const pos = new Map();
    ordered.forEach((n, i) => {
      if (i === 0) { pos.set(n.id, { x: W / 2, y: H / 2 }); return; }
      const angle = i * 2.399963; // ángulo áureo
      const radius = 46 * Math.sqrt(i) * 2.1;
      pos.set(n.id, {
        x: Math.min(W - 70, Math.max(70, W / 2 + Math.cos(angle) * radius * 1.45)),
        y: Math.min(H - 46, Math.max(46, H / 2 + Math.sin(angle) * radius * 0.82)),
      });
    });
    const edges = [];
    for (const n of notes) {
      for (const targetId of outgoing.get(n.id) ?? []) edges.push({ from: n.id, to: targetId });
    }
    return { pos, edges, degree };
  });

  function short(title) {
    return title.length > 24 ? title.slice(0, 23) + '…' : title;
  }
</script>

{#if notes.length === 0}
  <p class="empty">Todavía no hay notas para dibujar. Capturá la primera y volvé.</p>
{:else}
  <svg viewBox="0 0 {W} {H}" role="group" aria-label="Grafo de conexiones entre notas" class="graph">
    {#each layout.edges as e (e.from + '>' + e.to)}
      {const a = $derived(layout.pos.get(e.from))}
      {const b = $derived(layout.pos.get(e.to))}
      {#if a && b}
        <line x1={a.x} y1={a.y} x2={b.x} y2={b.y}
          class={{hot: e.from === selectedId || e.to === selectedId}} />
      {/if}
    {/each}
    {#each notes as n (n.id)}
      {const p = $derived(layout.pos.get(n.id))}
      {const r = $derived(9 + Math.min(layout.degree(n), 8) * 2.2)}
      <g class={['node', { selected: n.id === selectedId, inbox: n.status === 'inbox' }]}
         transform="translate({p.x},{p.y})" tabindex="0" role="button"
         aria-label="Abrir nota {n.title}"
         onclick={() => onselect(n.id)}
         onkeydown={(ev) => { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); onselect(n.id); } }}>
        <title>{n.title} · {layout.degree(n)} conexiones</title>
        <circle r={r} />
        <text y={r + 15} text-anchor="middle">{short(n.title)}</text>
      </g>
    {/each}
  </svg>
  <p class="hint">Tocá un nodo para abrir esa nota. El tamaño marca cuántas conexiones tiene.</p>
{/if}

<style>
  .graph { width: 100%; height: auto; display: block; }
  .graph line { stroke: var(--border-strong); stroke-width: 1.4; }
  .graph line.hot { stroke: var(--accent); stroke-width: 2.4; }
  .node { cursor: pointer; outline: none; }
  .node circle {
    fill: var(--surface); stroke: var(--accent); stroke-width: 2;
    transition: fill .15s ease;
  }
  .node.inbox circle { stroke-dasharray: 4 3; }
  .node:hover circle, .node:focus-visible circle { fill: var(--accent-soft); }
  .node.selected circle { fill: var(--accent); }
  .node text { fill: var(--text); font-size: 13px; pointer-events: none; }
  .empty, .hint { color: var(--muted); }
</style>
