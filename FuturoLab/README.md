# FuturoLab · Simulador personal de futuros

¿Y si estudio y cambio de rumbo? ¿Y si armo algo propio? ¿Y si bajo un cambio
y me cuido? FuturoLab pone esas preguntas en números: cuatro escenarios,
miles de caminos simulados mes a mes durante 30 años, y una banda de
resultados en vez de un número mágico.

No predice el futuro ni es asesoramiento financiero. Es un simulador de
escenarios: si los supuestos son fantasía, el resultado también. La gracia
está en probar supuestos pesimistas y optimistas y ver qué decisiones
aguantan en los dos mundos.

## Qué hace

- **Tu punto de partida**: edad, ingreso, gasto, ahorro, aporte mensual,
  horas de estudio, sueño, ejercicio, tolerancia al riesgo y una meta de
  patrimonio. Los valores que vienen son genéricos y redondos: cambialos.
- **Cuatro rumbos comparables**: seguir igual, estudiar y cambiar de rumbo,
  proyecto propio, y bajar el ritmo para cuidarse. Cada uno con sus
  parámetros editables (crecimiento del ingreso y del gasto, retorno y
  volatilidad, probabilidad de salto o de golpe, salud, gasto inicial).
- **Monte Carlo en el navegador**: 1.000, 2.000 o 5.000 caminos por
  escenario, con semilla reproducible. Misma semilla y mismos datos, mismos
  resultados.
- **Resultados a 1, 5, 10 y 30 años**: patrimonio, ingreso mensual,
  habilidad/carrera (0 a 100), salud/energía (0 a 100) y libertad en meses
  de colchón, con percentiles 10, 50 y 90, más la probabilidad de llegar a
  tu meta.
- **Gráfico de bandas** del patrimonio en el tiempo, dibujado en SVG propio,
  sin librerías de gráficos.
- **Análisis de sensibilidad**: qué palanca mueve más la aguja a 10 años
  (aportar más, gastar menos, ganar más, estudiar más, retorno, dormir y
  moverse).
- **Carta a tu yo de dentro de 10 años**, armada con una plantilla local y
  tus números. Sin inteligencia artificial.
- **Guardar configuraciones con nombre**, exportar e importar JSON, y
  borrar todo con confirmación.

## Privacidad

- Sin cuenta, sin servidor, sin claves y sin rastreadores.
- Sin CDN en runtime: todo el código viaja en el propio build.
- Tus datos quedan en el `localStorage` de tu navegador. Si exportás el
  JSON, ese archivo es tuyo y lo guardás donde quieras.
- El botón de borrar limpia la configuración y lo guardado de ese navegador.

## Cómo correrlo

```bash
npm install
npm run dev     # desarrollo
npm test        # tests del motor Monte Carlo
npm run build   # genera dist/ (base './', sirve desde cualquier subcarpeta)
```

## Cómo está hecho

SolidJS + Vite + TypeScript. El motor de simulación vive en
`src/engine.ts`, separado de la interfaz, y tiene tests en
`tests/engine.test.ts`: determinismo con semilla, percentiles, monotonía
(aportar más o gastar menos no puede empeorar la mediana) y probabilidad de
meta en los extremos.

El modelo, en criollo: cada camino avanza mes a mes. El ingreso puede pegar
saltos (ascenso, proyecto que sale bien) o comerse golpes de un año; la
parte invertida del ahorro rinde con ruido según retorno medio y
volatilidad; la habilidad crece con las horas de estudio, con rendimientos
decrecientes, y empuja la probabilidad de salto; la salud responde al sueño,
al ejercicio, al ritmo del escenario y a la edad. La tolerancia al riesgo
mueve un poco el retorno esperado y la volatilidad.

Limitaciones honestas: es un modelo simplificado. No conoce impuestos,
jubilaciones, herencias, hijos, hipotecas ni la vida real en general. Los
índices de habilidad y salud son inventados para comparar rumbos, no miden
nada médico ni laboral. Sirve para pensar, no para decidir solo con esto.

## Qué aprender de SolidJS acá

- **Señales en vez de re-render**: `createSignal` y `createMemo` actualizan
  solo lo que depende del dato que cambió; el componente no se vuelve a
  ejecutar entero como en React.
- **JSX sin DOM virtual**: Solid compila el JSX a operaciones directas sobre
  el DOM. Por eso el bundle sale chico.
- **El motor fuera de la UI**: `engine.ts` no sabe nada de Solid. Se puede
  testear con Vitest sin montar la interfaz, y mañana se podría reusar en
  otro lado.
- **Control de flujo propio**: `<For>` y `<Show>` en lugar de `map` y
  ternarios sueltos, con reactividad fina en cada fila.
