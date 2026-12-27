# GotaDiaria

Hice GotaDiaria porque la idea de «invertir 5 € al día» suena muy bien en un vídeo de treinta segundos, y muy mal cuando te sentás a hacer las cuentas con comisiones. Esta página es mi manera de hacer esas cuentas en voz alta: qué pasa si apartás entre 1 y 15 € por día, cuánto se comen las comisiones si operás a diario en vez de agrupar semanal o mensual, y cuánto vale el resultado en euros de hoy si la inflación sigue haciendo de las suyas.

**Lo primero, y va en serio: esto no es asesoramiento financiero.** No recomiendo ningún activo, fondo, acción, cripto ni broker concreto. No hay «la mejor apuesta de hoy», no hay datos de mercado en vivo y nadie puede prometerte rentabilidad. La calculadora trabaja con supuestos que elegís vos —incluidos supuestos negativos— y el resultado es aritmética, no una previsión. Las categorías que explico son genéricas y educativas (cuenta remunerada, fondo monetario, bonos, fondo indexado diversificado, acciones sueltas, cripto), sin nombrar productos. Si una decisión de dinero te quita el sueño, hablá con un profesional regulado antes de mover un euro.

## Qué hace

- **Calculadora**: importe diario de 1 a 15 €, años, rentabilidad anual hipotética (−10 % a +12 %, etiquetada como supuesto tuyo), comisión fija y/o porcentual por operación e inflación supuesta. Devuelve total aportado, valor final bajo ese supuesto, ganancia o pérdida, coste en comisiones, valor en euros de hoy, gráfico SVG y tabla año por año.
- **Comparador de frecuencia**: el mismo dinero total al año operando a diario, semanal o mensual, con operaciones/año y coste de comisiones. La conclusión se genera desde los números: con comisión fija por operación, agrupar suele salir igual o mejor con menos fricción.
- **Escenarios** pesimista/base/optimista con rentabilidades editables. Es un rango de supuestos, no una predicción; la realidad puede quedar fuera.
- **Antes de invertir**: checklist (fondo de emergencia, deudas caras, plazo, comisiones, impuestos en España en términos generales sin cifras que caduquen) y un cuestionario breve de tolerancia al riesgo con resultado educativo. No genera ninguna cartera recomendada.
- **Diario local de aportaciones**: fecha, importe y nota, con total acumulado y racha de días. Estado vacío honesto, ejemplo de tres días cargable y borrable, exportación CSV del diario y JSON de todo, importación JSON y borrado completo con doble confirmación.

## Privacidad

Sin cuenta, sin servidor, sin rastreadores, sin claves y sin CDNs en tiempo de ejecución. Todo lo que escribís queda en el `localStorage` de tu navegador y no sale de ahí. Si cambiás de navegador o borrás los datos del sitio, se va: exportá el JSON si querés copia.

## Cómo correrla

```bash
npm install
npm run dev     # desarrollo
npm test        # tests de la lógica financiera (vitest)
npm run build   # genera dist/, listo para GitHub Pages
```

La base de Vite es `/GotaDiaria/`, pensada para publicarse en `https://famatias.github.io/GotaDiaria/`.

## El modelo, sin letra chica escondida

Apartás el importe diario × 365 días al año. Cada aportación paga su comisión (fija + porcentaje) y entra al principio de su periodo; el saldo crece con el factor `(1 + r)^(1/operaciones por año)`, donde `r` es tu supuesto anual. El valor en euros de hoy es el valor final dividido por `(1 + inflación)^años`. No incluye impuestos ni costes que no sean la comisión que cargues: en la vida real también cuentan, y la página lo dice.

## Tecnología

Preact + Vite. La lógica financiera vive en `src/lib/finance.js`, pura y testeada en `src/lib/finance.test.js`; la interfaz es un solo componente en `src/app.jsx` con estilos propios en `src/styles.css`. Sin librerías de gráficos: el SVG se dibuja a mano.
