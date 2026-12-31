# PROBETA — Laboratorio de potabilización

El cuaderno de laboratorio de una planta potabilizadora, convertido en herramienta que se puede tocar.

Trabajé años en laboratorio y sala de control de plantas de agua. Este simulador junta lo que un operador de laboratorio hace todos los días, en una sola pantalla y sin registro:

- **Fichas de determinación**: turbiedad, pH, cloro libre y total, color, conductividad y residuo, alcalinidad, aluminio soluble y total, amonio, oxidabilidad, coagulación y ensayo de jarras, filtración de muestras, muestreo y redondeo. Qué mide cada una, método estándar, equipo, referencia pública orientativa y qué revisar si se sale de rango.
- **Calculadoras de banco**: dosis de producto (kg/día y L/h de dosificación), diluciones C₁·V₁ = C₂·V₂, alcalinidad por titulación, residuo disuelto desde conductividad y solución madre para jarras.
- **Ensayo de jarras jugable**: seis vasos con dosis crecientes sobre un agua cruda que vos configurás (turbiedad, pH, alcalinidad). Gana la menor dosis que deja el sobrenadante en objetivo; la sobredosis reestabiliza y empeora, como en el banco real.
- **Registro de turno**: rondas con semáforo contra referencias públicas, tendencia de turbiedad y cloro e historial que queda solo en tu navegador.
- **Entrenamiento de criterio**: casos de banco — llega este resultado, ¿qué hacés?

## Qué es y qué no es

Es un **simulador genérico de formación**: métodos estándar del sector, datos ficticios y referencias públicas orientativas. No es el procedimiento de ninguna empresa, no lleva marca de ninguna planta y no sustituye el instructivo ni los límites de tu instalación. Si un valor de acá contradice tu instructivo, manda tu instructivo.

## Fuentes públicas consultadas

El contenido se redactó de cero a partir de conocimiento del oficio y de estas referencias públicas; no se copió texto de ninguna:

- OMS, *Guidelines for Drinking-water Quality* (4.ª ed. con adendas): cloro libre ≥ 0,5 mg/L tras 30 min de contacto a pH < 8 y ≥ 0,2 mg/L en el punto de entrega; aluminio practicable ≤ 0,1 mg/L en plantas grandes y ≤ 0,2 mg/L en pequeñas; color ≤ 15 TCU; pH operativo habitual 6,5–8,5. Anexo 3: http://cdn.who.int/media/docs/default-source/wash-documents/water-safety-and-quality/dwq-guidelines-4/gdwq4-with-add1-annex3.pdf
- Real Decreto 3/2023 (España), anexo I, valores paramétricos usados como referencia orientativa en fichas y semáforo: turbidez 4,0 UNF en red y 0,8 UNF a salida de ETAP, pH 6,5–9,5, conductividad 2.500 µS/cm a 20 °C, cloro libre residual 1,0 mg/L, cloro combinado 2,0 mg/L, aluminio 200 µg/L, amonio 0,50 mg/L, oxidabilidad 5,0 mg/L, color 15 mg/L Pt/Co. Resumen consultado: https://aquaverix.com/es/parametros-agua-potable-limites-rd-3-2023/
- Método DPD para cloro libre y total, ISO 7393-2: reacción a pH 6,2–6,5, lectura fotométrica ~510–550 nm, yoduro para el total, interferencias (manganeso oxidado, color/turbiedad) y corrección con blanco. Resumen consultado: https://orochem.org/1566784933.html
- Ensayo de jarras, práctica estándar ASTM D2035: seis vasos de 1 L, mezcla rápida ~1 min, mezcla lenta 15–20 min, sedimentación 15–30 min, lectura del sobrenadante y elección de la menor dosis que alcanza el objetivo (codo de la curva, no mínimo absoluto). Guías consultadas: https://flocsource.com/guides/jar-test/ y https://wateroperatorpracticetest.com/guides/jar-testing-explained
- Alcalinidad por titulación a pH ≈ 8,3 (P) y ≈ 4,5 (T), expresada como CaCO₃, y reparto OH⁻/CO₃²⁻/HCO₃⁻ según P y T; residuo disuelto estimado como TDS ≈ k × conductividad con k ≈ 0,55–0,70 en aguas potables. Referencias consultadas: https://bpsc.careercraftlabs.org/read/gate-es-chem-ch01 y https://www.alsglobal.com/news-and-publications/2022/11/enviromail-42-canada-accurate-tds-measurement

## Técnica

Un solo `index.html`, JavaScript vanilla, sin registro, sin rastreadores y sin claves. El registro de turno se guarda en `localStorage`. Pensado primero para el móvil: navegación inferior con el pulgar y objetivos táctiles grandes.

▶️ Probala: https://famatias.github.io/ProbetaLab/
