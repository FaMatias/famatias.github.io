# Guía de aprendizaje · Sinapsis con Svelte 5

Notas cortas para retomar el proyecto sin releer todo el código.

## El mapa

| Archivo | Qué mirar |
| --- | --- |
| `src/lib/model.js` | Lógica pura: `buildLinkIndex`, `searchNotes`, `gradeReview`, `renderMarkdown`, `validateImport` |
| `src/lib/model.test.js` | Tests con `node:test`, sin framework extra |
| `src/App.svelte` | Estado con runes, vistas (notas / grafo / repaso), atajos, importar/exportar |
| `src/lib/Graph.svelte` | SVG con props, `$derived.by` y nodos enfocables por teclado |
| `vite.config.js` | Plugin de Svelte y `base: './'` para rutas relativas |

## Conceptos de Svelte 5 que usa

1. **Runes de estado**: `let notes = $state(...)`. Reasignar el array (`notes = notes.map(...)`) dispara la actualización.
2. **Derivados**: `let stats = $derived(computeStats(notes))` y `$derived.by(() => {...})` cuando hay varios pasos. No se guardan a mano: se recalculan solos.
3. **Efectos**: `$effect` guarda en `localStorage` cada vez que cambian las notas. Es el lugar para efectos secundarios, no para derivar datos.
4. **Props**: `let { notes, onselect } = $props()` en el grafo. Los callbacks viajan como props comunes.
5. **Eventos**: `onclick={...}` directo en el HTML, sin directivas raras.
6. **Estilos acotados**: el `<style>` de `Graph.svelte` solo aplica a ese componente; las variables CSS globales viven en `app.css`.

## Decisiones que vale la pena entender

- **Modelo puro separado**: todo lo que se puede testear sin navegador está en `model.js`. La interfaz solo muestra y captura.
- **Markdown seguro sin librería**: primero se escapa todo el HTML (`& < > " '`), recién después se aplican formatos. El orden es la seguridad: si formateás antes de escapar, se te cuela código.
- **Backlinks como índice derivado**: no se guardan; se calculan de los `[[enlaces]]` cada vez. Una sola fuente de verdad: el texto de las notas.
- **Repaso simple**: intervalos que crecen por multiplicador según el grado (otra vez = 10 min, bien ≈ ×2,2, fácil ≈ ×3), con tope de 365 días. No es Anki, pero se entiende entero en 20 líneas.
- **Grafo determinista**: espiral con ángulo áureo ordenada por conexiones. Sin simulación física: siempre se ve igual y no gasta CPU.

## Para seguir practicando

- Agregar `[[enlace]]` con autocompletado al escribir.
- Guardar en IndexedDB si las notas crecen mucho (localStorage tiene tope ~5 MB).
- Vista de nota diaria y plantillas.
- Arrastrar nodos en el grafo y zoom con la rueda.
- Tests de componente cuando la interfaz crezca.

## Comandos

```bash
npm install
npm run dev
npm test
npm run build
```
