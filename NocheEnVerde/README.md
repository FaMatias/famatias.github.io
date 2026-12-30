# Noche en Verde

**El peligro no es la alarma. Es el dato perfecto.**

Un juego diario de atención y memoria. Estás solo en el turno de noche de una
planta potabilizadora ficticia. Todo está en verde. Y una de estas tres cosas
es verdad: un sensor está mintiendo, hay una contradicción física real, o
nadie miente y la noche está sana.

Jugalo en https://famatias.github.io/NocheEnVerde/

## Cómo se juega

1. **El relevo.** Leés las notas del turno saliente. Después desaparecen.
   Para siempre. Tu libreta tiene solo 3 renglones: elegí bien qué guardar.
2. **La vigilancia.** La planta vive: niveles, caudales, dosificación, cloro.
   Nada grita. Podés marcar sospechas sin acusar todavía.
3. **La interrupción.** Suena el teléfono, te piden un cálculo, y mientras
   tanto la planta sigue sin vos.
4. **La acusación.** Qué miente, cuál es tu prueba y cuánta seguridad tenés.
5. **La autopsia.** La noche se rebobina y ves el segundo exacto en que la
   pista estuvo delante tuyo.

## Las reglas que rompe

- **Una partida por día. Sin reintento.** Todos juegan la misma noche
  (semilla diaria determinista).
- **Sin rachas, sin notificaciones, sin premios por volver.** Un juego de
  atención no debería pelear por la tuya.
- **A veces nadie miente.** Inventar una falla en una noche sana es el peor
  error de un operador, y acá también.
- **Puntúa la duda calibrada, no la velocidad.** Acertar adivinando casi no
  suma; equivocarte muy seguro resta mucho.
- Hay modo práctica, etiquetado como tal. La noche oficial no se repite.

## Por qué así

Trabajé años mirando pantallas en verde de madrugada. El peligro real casi
nunca es la alarma: es el valor que se ve perfecto y no cierra con el resto.
Quise convertir eso en juego sin convertirlo en otra app de «entrená tu
cerebro» con rachas y notificaciones. Por eso la planta es la protagonista,
la interfaz es una sala de control y no una página web, y el puntaje premia
decir «no estoy seguro» cuando no estás seguro.

No prometo que esto mejore tu atención en general: mejorar en un juego no
siempre pasa al trabajo o al estudio. Lo que sí mide, noche a noche, son tus
aciertos, tus falsas alarmas y qué tan bien calibrada está tu confianza.

## Decisiones técnicas

- HTML, CSS y JavaScript a secas, sin build ni librerías. Abrís el enlace y
  anda, también en el móvil.
- La escena SCADA es SVG propio con tanques, cañerías y flujo animado; el
  fondo es canvas con polvo de luz. Sin imágenes externas.
- Cada mentira tiene firma: el sensor congelado no tiene ruido, el desviado
  deriva siempre para el mismo lado, la pérdida rompe el balance.
- Sin registro ni rastreadores. La partida del día y tus estadísticas viven
  en `localStorage`, en tu navegador.

## Qué aprendí

Que la parte difícil no es esconder la falla: es que la noche sana también
sea creíble. Si todo ruido parece pista, el jugador acusa siempre. Calibrar
el ruido para que dudar sea una decisión de verdad fue el trabajo fino.

---

Hecho a mano por Fabricio Matías Toso, en España. Sin rastreadores.
