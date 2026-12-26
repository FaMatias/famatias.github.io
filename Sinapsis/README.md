# Sinapsis · Segundo cerebro

Una app de notas conectadas que hice para practicar **Svelte 5** y, de paso, tener dónde tirar ideas sin que queden enterradas en una carpeta.

La idea es simple: capturás rápido en un inbox, después ordenás con etiquetas y enlaces tipo `[[Otra nota]]`, y la app te muestra los backlinks, un grafo de conexiones y una cola de repaso espaciado para que lo importante no se te borre de la cabeza.

## Qué hace

- **Captura rápida**: escribís, Enter, cae en el inbox. Ordenar viene después.
- **Notas con Markdown básico**: títulos, negrita, cursiva, listas, citas, código y enlaces. La vista previa escapa todo el HTML antes de formatear, así que nada de lo que escribas puede inyectar código.
- **Enlaces `[[Título]]`** con backlinks automáticos: cada nota muestra a quién enlaza y quién la enlaza. Si el enlace apunta a una nota que no existe, te ofrece crearla.
- **Búsqueda de texto completo** con ranking (pesa más el título, después las etiquetas, después el cuerpo) y sin importar acentos.
- **Grafo de conexiones** en SVG, clicable, sin librerías: las notas más conectadas quedan cerca del centro.
- **Repaso espaciado**: las notas activas vencidas forman una cola; calificás «otra vez / difícil / bien / fácil» y el intervalo crece según cómo te fue.
- **Filtros** por estado (inbox / activa / archivada) y por etiqueta.
- **Estadísticas**: notas, enlaces, huérfanas, inbox, repasos de hoy y racha de días capturando.
- **Atajos**: `Ctrl/⌘+K` o `/` buscar, `C` capturar, `N` nota nueva, `G` grafo, `R` repaso, `Esc` cerrar.
- **Exportar / importar**: JSON (respaldo completo) y Markdown. Importa JSON propio o un `.md` suelto al inbox.
- Responsive, con modo oscuro según tu sistema y navegación por teclado.

Las notas que vienen al principio son ejemplos genéricos para ver cómo se conecta todo. Se editan y se borran como cualquier otra.

## Privacidad

Sin cuenta, sin servidor, sin claves y sin rastreadores. No hay CDN ni fuentes externas: todo el código viaja en el build. Tus notas se guardan solo en el `localStorage` de tu navegador.

Eso tiene una contracara honesta: si borrás los datos del navegador, se van las notas. Exportá el JSON cada tanto como respaldo. Y «Borrar todo» borra todo de verdad, con confirmación previa.

## Cómo correrla

Necesitás Node 18 o más nuevo.

```bash
npm install
npm run dev      # desarrollo, con recarga en caliente
npm test         # tests del modelo (búsqueda, backlinks, repaso, markdown seguro)
npm run build    # build de producción en dist/
npm run preview  # probar el build localmente
```

El `dist/` es estático y usa rutas relativas (`base: './'`), así que se puede servir desde cualquier subcarpeta.

## Cómo está armada

- `src/lib/model.js` — el modelo puro, sin DOM ni red: enlaces, búsqueda, repaso, estadísticas, Markdown seguro, importar/exportar. Es lo que cubren los tests.
- `src/App.svelte` — la interfaz con runes de Svelte 5 (`$state`, `$derived`, `$effect` para guardar en local).
- `src/lib/Graph.svelte` — el grafo SVG.
- `src/app.css` — estilos con variables, claro/oscuro según el sistema.

Sin dependencias de runtime: Svelte compila a JavaScript común y Vite solo trabaja en desarrollo.

## Qué aprendí de Svelte haciendo esto

- Las **runes** (`$state`, `$derived`, `$effect`) se leen casi como JavaScript normal; la reactividad no necesita envolver todo en objetos especiales.
- `$derived.by()` para cálculos con varios pasos (la lista filtrada) y `$effect` para el efecto secundario de guardar.
- Los componentes son un solo archivo con su `<style>` acotado: el grafo lleva sus estilos sin pisar el resto.
- Como compila en vez de llevar un framework pesado al navegador, el bundle final es chico.
- Separar el modelo puro del componente paga doble: se testea con el runner de Node sin montar la interfaz.

Más detalle en [GUIA-APRENDIZAJE.md](GUIA-APRENDIZAJE.md).
