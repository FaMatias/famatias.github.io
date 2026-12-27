# Guía de aprendizaje — GotaDiaria

Notas para mí: qué quise practicar con este proyecto y dónde mirar si vuelvo dentro de seis meses sin acordarme de nada.

## Por qué Preact

Ya había tocado React, Vue, Svelte, Solid, Angular y Lit en otros proyectos de la página. Preact me interesaba porque es «React en miniatura»: componentes, hooks (`useState`, `useMemo`, `useEffect`, `useRef`) y JSX casi idénticos, pero el runtime pesa unos 3–4 KB en vez de decenas. Para una calculadora que tiene que cargar rápido en el móvil, eso encaja.

Lo que aprendí o confirmé:

- **JSX con Preact usa `class`, no `className`** (acepta los dos, pero `class` es lo idiomático y más corto). Los eventos son `onInput`/`onChange` como en React, y el objeto de evento trae `currentTarget` igual.
- **`@preact/preset-vite`** configura el JSX automático: no hace falta importar `h` en cada archivo. Solo importo `render` en `main.jsx` y los hooks donde los uso.
- **El estado persistido** se resuelve con un único objeto de estado + un `useEffect` que lo vuelca a `localStorage` en cada cambio. Simple y suficiente; no necesité ninguna librería de estado.
- **`useMemo` para los cálculos**: la simulación diaria de 40 años son 14.600 iteraciones, trivial, pero memoizar evita recalcular en cada tecla del diario. La lección es separar «estado» de «derivado»: lo derivado no se guarda, se calcula.
- **SVG a mano** en vez de una librería de gráficos: dos polilíneas y una rejilla son veinte líneas de código y cero dependencias. El truco es mapear año→x y euros→y con dos funciones y construir el string de puntos.

## La parte que más cuidé: la honestidad

El riesgo de una app así no es técnico, es de mensaje. Decisiones que tomé y quiero mantener en proyectos parecidos:

1. **Ningún supuesto por defecto «vendedor»**: la rentabilidad inicial es modesta y el campo dice «supuesto tuyo, no una previsión». El rango incluye negativos y la interfaz muestra la palabra «pérdida» cuando toca.
2. **El aviso de no-asesoramiento va tres veces**: cabecera, resultados y pie. No es letra chica; es parte del diseño.
3. **Sin productos concretos**: solo categorías genéricas con riesgo/volatilidad/horizonte cualitativos. En el momento en que nombrás un fondo, estás recomendando.
4. **La conclusión del comparador sale de los números** (`frequencyVerdict` en `finance.js`), no de un texto fijo. Si la comisión es cero, dice que la frecuencia casi no importa; si la comisión fija castiga, lo cuantifica.
5. **Impuestos sin cifras**: en España las normas cambian; puse la explicación general y la derivación a la Agencia Tributaria en vez de tipos que caducan y pueden inducir a error.

## El modelo financiero, para poder defenderlo

- Total anual fijo: `importeDiario × 365`, igual en las tres frecuencias. Así la comparación es justa: solo cambia cuántas veces pagás comisión y cuándo entra el dinero.
- Cada operación aporta `totalAnual / operacionesPorAño`, paga `comisiónFija + aportación × comisión%` y el neto entra al principio del periodo.
- Crecimiento por periodo: `(1 + r)^(1/operacionesPorAño)`. Es la forma correcta de repartir una rentabilidad anual entre periodos sin inventar interés simple.
- Valor real: `valorFinal / (1 + inflación)^años`.
- Todo esto está testeado en `src/lib/finance.test.js`: sin rentabilidad el valor iguala lo aportado, con −10 % hay pérdida, una comisión de 0,50 € sobre 1 € diario se come la mitad, diario vs mensual con comisión fija, inflación, racha del diario y escape de comillas en el CSV.

## Qué haría distinto o qué sigue

- Partir `app.jsx` en componentes por sección si crece; hoy un archivo se lee de un tirón y para este tamaño está bien.
- Añadir un modo «apartar a diario, operar mensual» como cuarta columna del comparador, que es el consejo práctico que ya doy en el texto.
- Tests de interfaz con Testing Library si algún día la lógica de formularios se complica; hoy la lógica pura cubierta me alcanza.

## Comandos

```bash
npm install
npm run dev
npm test
npm run build   # dist/ con base /GotaDiaria/
```
