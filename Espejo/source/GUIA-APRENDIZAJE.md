# Guía de aprendizaje: Lit y Web Components

Notas mías de lo que aprendí construyendo Espejo. Si venís de Angular o React, esto es lo que cambia.

## La idea central

Un Web Component es una etiqueta HTML tuya (`<espejo-app>`) que el navegador entiende de forma nativa: clase que extiende `HTMLElement`, Shadow DOM para encapsular estilos y `customElements.define()` para registrarla. Lit es una capa fina encima de ese estándar: no inventa un modelo nuevo, te ahorra el trabajo repetitivo de renderizar y reaccionar a cambios.

## Lo que usé y para qué

- **`LitElement` + `static properties`**: declarar propiedades reactivas. Cuando cambia `this.tab` o `this.state`, Lit re-renderiza solo lo que cambió. Con `state: true` la propiedad es interna y no se expone como atributo.
- **Plantillas `html`**: template literals con bindings. `@click=${...}` para eventos, `.value=${...}` para propiedades del DOM (no atributos, importante en inputs y checkboxes), y composición con funciones que devuelven plantillas (`renderValues()`, `renderDecisions()`).
- **`css` y Shadow DOM**: los estilos viven dentro del componente y no se filtran ni entran desde fuera. Adiós a pelear con especificidad global; a cambio, todo estilo que necesites tiene que estar declarado adentro.
- **`nothing`**: el valor para "no renderizar nada" en condicionales, más limpio que devolver `''`.

## Decisiones de arquitectura

- **Lógica pura separada** (`src/logic.js`): matriz ponderada, brechas de valores, sensibilidad y patrones son funciones sin DOM ni `localStorage`. Eso hace que los tests con Vitest sean directos: entra un objeto, sale un número. El componente solo pinta y guarda.
- **Estado en un solo objeto** serializable a JSON. Guardar es `localStorage.setItem` con el objeto entero; exportar/importar es el mismo objeto. Simple y suficiente para una app personal.
- **Inputs de texto con `@change`, sliders con `@input`**: si re-renderizás en cada tecla, el cursor puede saltar; con `change` el dato se guarda al salir del campo. Los sliders sí necesitan respuesta inmediata porque el número al lado tiene que moverse con el dedo.

## Tropiezos reales

- `.checked` y `.value` van con punto: sin punto seteás el atributo, y en un checkbox eso no refleja el estado visual como esperás.
- Los `id` dentro del Shadow DOM no chocan con la página, pero `document.getElementById` no los ve: hay que buscar en `this.shadowRoot`.
- El build de Vite con `base: '/Espejo/'` es lo que hace que los assets resuelvan bien en GitHub Pages cuando la app vive en una subcarpeta.

## Qué me llevo

Para una app personal de una sola pantalla, Lit alcanza y sobra: bundle chico, cero dependencia de un framework grande y conocimiento que es estándar web, no de una empresa. Si mañana Lit desaparece, el componente sigue siendo un Web Component válido con cambios menores. Eso, para proyectos que quiero que duren años sin mantenimiento, vale mucho.
