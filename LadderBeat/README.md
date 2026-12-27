# LadderBeat · Un PLC que hace música

Vengo de planta y de SCADA, y me cansé de que todo proyecto de automatización terminara en un tanque. LadderBeat es la misma lógica de siempre —ciclo de scan, contactos NA/NC, ramas en paralelo, bobinas SET/RESET, temporizadores TON/TOF, contadores CTU y flancos R_TRIG/F_TRIG— pero el proceso que controla es un ritmo: bombo, caja, hi-hat, bajo, notas y luces.

Probalo acá: https://famatias.github.io/LadderBeat/

## Cómo está hecho

- **Motor PLC en Rust** (`src/plc.rs`), compilado a WebAssembly sin dependencias. Ejecuta los rungs en orden en cada scan, como un autómata real: si dos rungs escriben la misma salida, manda el último.
- **Interfaz en TypeScript** (`src/app.ts`) con Web Audio: cada salida suena en su flanco de subida y los sonidos se sintetizan en el navegador, sin archivos de audio.
- El WASM va embebido en el propio HTML, así que la página funciona sin servidor, sin registro y sin rastreadores.
- Tu programa se guarda en tu navegador, se exporta a JSON o viaja dentro del enlace que compartís.

## Entradas y salidas

Entradas de reloj: I0 semicorchea, I1 negra, I2 tiempos 2 y 4, I3 corchea, I6 inicio de compás, I7 fill final. I4 es un botón manual e I5 un interruptor. M0–M7 son memorias internas. Salidas: Q0 bombo, Q1 caja, Q2 hi-hat, Q3 bajo, Q4 nota, Q5 luces.

Los bloques TON, TOF, CTU y los flancos actúan sobre la corriente que les llega por la rama, así que van después de un contacto. La salida de un CTU es su bit *done*: se mantiene hasta que lo reseteás, como en un PLC de verdad.

## Ideas para seguir

- Guardar y publicar ritmos con un backend propio.
- Sacar el programa a un ESP32 con LEDs o relés, para que el ladder mueva algo físico.
