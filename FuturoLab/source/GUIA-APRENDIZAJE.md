# Guía de aprendizaje · FuturoLab (SolidJS)

Idea de fondo: aprender SolidJS haciendo algo que sirve. Esta app es chica a
propósito: un motor de simulación puro y una interfaz que lo muestra.

## Ruta sugerida (una tarde)

1. **El motor primero** (`src/engine.ts`). Leé `simularEscenario`: un bucle
   de caminos, adentro un bucle de meses. Fijate cómo la semilla
   (`crearRng`, mulberry32) hace que todo sea reproducible, y cómo los
   percentiles salen de ordenar los resultados de cada horizonte.
2. **Los tests** (`tests/engine.test.ts`). Corré `npm test` y después rompé
   algo a propósito (por ejemplo, el signo del aporte) para ver qué test lo
   caza. La monotonía es el test más útil: aportar más no puede empeorar la
   mediana.
3. **Señales** (`src/App.tsx`). Buscá `createSignal` y `createMemo`. La
   diferencia con React: el cuerpo del componente corre una sola vez; lo que
   se actualiza son las expresiones que leen señales. Por eso `base()` se
   llama como función: es una lectura reactiva, no una variable.
4. **Listas y condicionales**: `<For>` para escenarios, palancas y guardados;
   `<Show>` para resultados y confirmaciones. Compará con el `map` de React
   o el `v-for` de Vue: acá cada fila es un nodo reactivo propio.
5. **El gráfico sin librerías**: el SVG de bandas se arma con dos
   `polyline`/`polygon` y una función de escala. Entender eso vale más que
   aprender la API de una librería de gráficos.
6. **Persistencia local**: `localStorage` para la configuración y los
   guardados, exportar/importar JSON con `Blob` y `File`. Todo sin servidor.

## Experimentos para seguir

- Agregá un quinto escenario (por ejemplo, «año sabático») y mirá qué hay
  que tocar: el motor no cambia, solo la lista y la interfaz.
- Meté inflación separada del crecimiento del gasto y compará.
- Hacé que la carta incluya el percentil 10 como «plan B»: ¿qué harías si
  sale el camino flojo?
- Probá `npm run build` y mirá el tamaño del bundle. Después pensá cuánto
  pesaría lo mismo con un framework de DOM virtual.

## Trampas comunes al venir de React/Vue

- Desestructurar props rompe la reactividad en Solid: se accede siempre por
  `props.algo`.
- Una señal leída fuera de un contexto reactivo (memo, efecto o JSX) no se
  actualiza sola: devuelve el valor del momento.
- No hay `useEffect` para todo: `createEffect` es para efectos secundarios
  (guardar, sincronizar), no para derivar datos. Para derivar, `createMemo`.
