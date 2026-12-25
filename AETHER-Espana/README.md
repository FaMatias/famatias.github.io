# AETHER España

La idea original era enorme: un gemelo digital del planeta entero, con un agente para cada persona. Me voló la cabeza, pero también me quedó claro que eso, a esa escala, es infraestructura de gigante y un riesgo de privacidad si guarda la vida de la gente para simularla.

Así que lo bajé a tierra a un país. España, con datos públicos reales y sin pedirle datos a nadie.

## Qué hace

- Muestra indicadores reales: inflación del INE, euríbor del Banco de España, paro de Eurostat, generación renovable de Red Eléctrica y PIB y CO₂ del Banco Mundial.
- Al abrir intenta refrescar esos datos desde las APIs públicas, sin claves. Si alguna no responde, usa la foto verificada de diciembre de 2026 y lo avisa en pantalla.
- Simula 5.000 futuros con Monte Carlo a 1, 5 y 10 años: vivienda, empleo, inflación, energía y clima, con shocks correlacionados (si sube la energía, empuja la inflación y el euríbor; si cae el PIB, sube el paro).
- Deja meter tus números —ingreso, alquiler, ahorro, precio de vivienda que mirás, sector— y te devuelve rangos: poder de compra, probabilidad de juntar la entrada y cuota estimada. Todo corre en tu navegador y queda en tu navegador.
- Muestra el grafo causal del modelo, tocable, para que se vea qué empuja qué. Sin caja negra.

## Lo que no es

No predice el futuro ni es asesoramiento financiero. Los parámetros salen de la historia reciente de cada serie y de relaciones económicas estándar simplificadas. Sirve para pensar en rangos y decisiones robustas, no para apostar.

AEMET exige una clave gratuita propia para su API, así que no la uso sin clave de cada visitante: el clima entra como tendencia de calentamiento y emisiones, no como pronóstico meteorológico.

## Origen del concepto

La visión central de AETHER —el gemelo digital, los agentes personales y las capas de consecuencias— nació en una conversación con Grok, la IA de xAI, que me tiró la idea completa. Yo la bajé a escala país, elegí las fuentes públicas y la construí para que ayude sin invadir a nadie.

## Tecnología

Un solo archivo HTML, sin registro, sin claves y sin servidor. JavaScript vanilla, SVG para el grafo y canvas para el gráfico.

Probala: https://famatias.github.io/AETHER-Espana/
