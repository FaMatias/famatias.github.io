# Espejo

Mirate antes de decidir.

Espejo es una herramienta de reflexión que armé para juntar tres cosas que suelo mirar por separado: qué valores digo que me importan, qué actividades me dan o me quitan energía, y cómo decido cuando la decisión es importante.

No es terapia ni un diagnóstico psicológico. No interpreta a nadie: ordena lo que cada uno carga para verlo con más claridad.

En vivo: https://famatias.github.io/Espejo/

## Qué hace

- **Valores**: elegís los tuyos (lista amplia o con tus palabras), los ordenás, y puntuás importancia contra coherencia actual. La brecha entre las dos cifras es la conversación.
- **Energía**: registro rápido de actividades que cargan o descargan (−5 a +5), con balance de 7/30 días y gráfico divergente por actividad.
- **Decisiones**: opciones, criterios con peso, matriz ponderada con resultado y margen, análisis de sensibilidad (qué pasa si tu criterio principal pesa la mitad, el doble o desaparece), premortem, regla 10/10/10, checklist de sesgos y diario de decisión con fecha de revisión: qué elegiste, qué esperabas, qué pasó.
- **Patrones**: estadísticas simples de tu propio diario (decisiones revisadas, calibración entre confianza declarada y resultados, sesgos más reconocidos). Describen; no diagnostican.
- **Datos de ejemplo** ficticios y marcados como tales, cargables y borrables. Sin cargar nada, la app arranca en blanco: no hay datos de nadie precargados.

## Privacidad

Sin cuenta, sin servidor, sin rastreadores, sin claves, sin CDNs en runtime. Todo vive en el `localStorage` de tu navegador. Podés exportar e importar un JSON (tu única copia de seguridad) y borrar todo con confirmación.

## Tecnología

Lit (Web Components) + Vite. Quería probar el estándar web sin framework grande: un componente `espejo-app` con Shadow DOM, plantillas `html` y estilos encapsulados. La lógica pura (matriz ponderada, brechas, patrones) vive separada en `src/logic.js` y tiene tests con Vitest.

## Correr en local

```bash
npm install
npm run dev     # desarrollo
npm test        # tests de la lógica
npm run build   # build a dist/ con base /Espejo/
```

## Estructura

- `src/logic.js` — lógica pura testeable: valores, energía, matriz, sensibilidad, patrones, ejemplo.
- `src/logic.test.js` — tests con Vitest.
- `src/espejo-app.js` — el componente Lit completo (vistas y estado).
- `src/main.js` — punto de entrada.
- `GUIA-APRENDIZAJE.md` — lo que aprendí de Lit y Web Components haciendo esto.
