import { For, Show, createMemo, createSignal, onMount } from "solid-js";
import {
  BASE_POR_DEFECTO,
  ESCENARIOS_POR_DEFECTO,
  analisisSensibilidad,
  simularTodos,
  type BaseInputs,
  type PalancaSensibilidad,
  type ScenarioParams,
  type ScenarioResult,
} from "./engine";

const CLAVE_CONFIG = "futurolab:config:v1";
const CLAVE_GUARDADOS = "futurolab:guardados:v1";

interface Guardado {
  nombre: string;
  fecha: string;
  base: BaseInputs;
  escenarios: ScenarioParams[];
}

const fmtMoneda = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
  maximumFractionDigits: 0,
});
const fmtNumero = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 0 });
const moneda = (valor: number) => fmtMoneda.format(Math.round(valor));
const porcentaje = (valor: number) => `${Math.round(valor * 100)} %`;

function leerGuardados(): Guardado[] {
  try {
    const crudo = localStorage.getItem(CLAVE_GUARDADOS);
    if (!crudo) return [];
    const datos = JSON.parse(crudo);
    return Array.isArray(datos) ? datos : [];
  } catch {
    return [];
  }
}

function Campo(props: {
  id: string;
  etiqueta: string;
  valor: number;
  min?: number;
  max?: number;
  paso?: number;
  ayuda?: string;
  onCambio: (valor: number) => void;
}) {
  return (
    <div class="campo">
      <label for={props.id}>{props.etiqueta}</label>
      <input
        id={props.id}
        type="number"
        inputmode="decimal"
        value={props.valor}
        min={props.min}
        max={props.max}
        step={props.paso ?? 1}
        onInput={(e) => {
          const numero = e.currentTarget.valueAsNumber;
          props.onCambio(Number.isFinite(numero) ? numero : 0);
        }}
      />
      <Show when={props.ayuda}>
        <small>{props.ayuda}</small>
      </Show>
    </div>
  );
}

export default function App() {
  const [base, setBase] = createSignal<BaseInputs>({ ...BASE_POR_DEFECTO });
  const [escenarios, setEscenarios] = createSignal<ScenarioParams[]>(
    ESCENARIOS_POR_DEFECTO.map((e) => ({ ...e })),
  );
  const [seleccionado, setSeleccionado] = createSignal(0);
  const [horizonte, setHorizonte] = createSignal(10);
  const [caminos, setCaminos] = createSignal(2000);
  const [semilla, setSemilla] = createSignal(2026);
  const [resultados, setResultados] = createSignal<ScenarioResult[]>([]);
  const [palancas, setPalancas] = createSignal<PalancaSensibilidad[]>([]);
  const [sucio, setSucio] = createSignal(false);
  const [guardados, setGuardados] = createSignal<Guardado[]>([]);
  const [nombreGuardado, setNombreGuardado] = createSignal("");
  const [confirmandoBorrado, setConfirmandoBorrado] = createSignal(false);
  const [mensaje, setMensaje] = createSignal("");
  let inputImportar: HTMLInputElement | undefined;

  const guardarConfig = () => {
    try {
      localStorage.setItem(
        CLAVE_CONFIG,
        JSON.stringify({ base: base(), escenarios: escenarios() }),
      );
    } catch {
      // Si el navegador bloquea el almacenamiento, la app sigue andando igual.
    }
  };

  const cambiarBase = (parcial: Partial<BaseInputs>) => {
    setBase((actual) => ({ ...actual, ...parcial }));
    setSucio(true);
    guardarConfig();
  };

  const cambiarEscenario = (indice: number, parcial: Partial<ScenarioParams>) => {
    setEscenarios((actuales) =>
      actuales.map((e, i) => (i === indice ? { ...e, ...parcial } : e)),
    );
    setSucio(true);
    guardarConfig();
  };

  const simular = () => {
    const res = simularTodos(base(), escenarios(), {
      caminos: caminos(),
      semilla: semilla(),
    });
    setResultados(res);
    setPalancas(
      analisisSensibilidad(
        base(),
        escenarios()[seleccionado()],
        semilla() + seleccionado() * 7919,
        800,
      ),
    );
    setSucio(false);
    setMensaje(
      `Listo: ${fmtNumero.format(caminos())} caminos por escenario, semilla ${semilla()}.`,
    );
  };

  onMount(() => {
    try {
      const crudo = localStorage.getItem(CLAVE_CONFIG);
      if (crudo) {
        const datos = JSON.parse(crudo);
        if (datos?.base) setBase({ ...BASE_POR_DEFECTO, ...datos.base });
        if (Array.isArray(datos?.escenarios) && datos.escenarios.length === 4) {
          setEscenarios(
            ESCENARIOS_POR_DEFECTO.map((defecto, i) => ({
              ...defecto,
              ...datos.escenarios[i],
            })),
          );
        }
      }
    } catch {
      // Config corrupta: se arranca con los valores por defecto.
    }
    setGuardados(leerGuardados());
    simular();
  });

  const resultadoSel = createMemo(() => resultados()[seleccionado()]);
  const horizonteSel = createMemo(() =>
    resultadoSel()?.horizontes.find((h) => h.anios === horizonte()),
  );

  const guardarEscenario = () => {
    const nombre = nombreGuardado().trim();
    if (!nombre) {
      setMensaje("Ponele un nombre antes de guardar.");
      return;
    }
    const nuevo: Guardado = {
      nombre,
      fecha: new Date().toISOString(),
      base: { ...base() },
      escenarios: escenarios().map((e) => ({ ...e })),
    };
    const lista = [...guardados().filter((g) => g.nombre !== nombre), nuevo];
    setGuardados(lista);
    localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(lista));
    setNombreGuardado("");
    setMensaje(`Guardado «${nombre}» en este navegador.`);
  };

  const cargarGuardado = (guardado: Guardado) => {
    setBase({ ...BASE_POR_DEFECTO, ...guardado.base });
    setEscenarios(
      ESCENARIOS_POR_DEFECTO.map((defecto, i) => ({
        ...defecto,
        ...(guardado.escenarios[i] ?? {}),
      })),
    );
    setSucio(true);
    guardarConfig();
    setMensaje(`Cargado «${guardado.nombre}». Tocá Simular para ver los números.`);
  };

  const borrarGuardado = (nombre: string) => {
    const lista = guardados().filter((g) => g.nombre !== nombre);
    setGuardados(lista);
    localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(lista));
  };

  const exportar = () => {
    const datos = {
      app: "FuturoLab",
      version: 1,
      base: base(),
      escenarios: escenarios(),
      guardados: guardados(),
    };
    const blob = new Blob([JSON.stringify(datos, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = "futurolab-datos.json";
    enlace.click();
    URL.revokeObjectURL(url);
    setMensaje("JSON exportado. Guardalo donde quieras: es tuyo.");
  };

  const importar = async (archivo: File) => {
    try {
      const datos = JSON.parse(await archivo.text());
      if (!datos?.base || !Array.isArray(datos?.escenarios)) {
        setMensaje("Ese archivo no parece un export de FuturoLab.");
        return;
      }
      setBase({ ...BASE_POR_DEFECTO, ...datos.base });
      setEscenarios(
        ESCENARIOS_POR_DEFECTO.map((defecto, i) => ({
          ...defecto,
          ...(datos.escenarios[i] ?? {}),
        })),
      );
      if (Array.isArray(datos.guardados)) {
        setGuardados(datos.guardados);
        localStorage.setItem(CLAVE_GUARDADOS, JSON.stringify(datos.guardados));
      }
      setSucio(true);
      guardarConfig();
      setMensaje("Datos importados. Tocá Simular para recalcular.");
    } catch {
      setMensaje("No pude leer ese archivo. Fijate que sea el JSON exportado.");
    }
  };

  const borrarTodo = () => {
    localStorage.removeItem(CLAVE_CONFIG);
    localStorage.removeItem(CLAVE_GUARDADOS);
    setBase({ ...BASE_POR_DEFECTO });
    setEscenarios(ESCENARIOS_POR_DEFECTO.map((e) => ({ ...e })));
    setGuardados([]);
    setConfirmandoBorrado(false);
    setSucio(true);
    setMensaje("Borrado. Quedan los valores genéricos por defecto.");
  };

  const carta = createMemo(() => {
    const resultado = resultadoSel();
    if (!resultado) return "";
    const h10 = resultado.horizontes.find((h) => h.anios === 10);
    if (!h10) return "";
    const m = h10.metricas;
    const palanca = palancas()[0];
    const lineas = [
      `Hola, yo de dentro de 10 años (tendrías unos ${h10.edad}):`,
      "",
      `Te escribo desde hoy, con ${base().edad} años, después de correr el escenario «${resultado.escenario.nombre}» en FuturoLab. No es una predicción: es lo que salía si los supuestos se parecían a la realidad, y ya sabemos que la realidad hace lo que quiere.`,
      "",
      `En la mitad de los caminos simulados llegabas a unos ${moneda(m.patrimonio.p50)} de patrimonio, con un ingreso de unos ${moneda(m.ingresoMensual.p50)} por mes. En el camino flojo (percentil 10) eran ${moneda(m.patrimonio.p10)} y en el bueno (percentil 90), ${moneda(m.patrimonio.p90)}. La probabilidad de llegar a la meta de ${moneda(base().metaPatrimonio)} era del ${porcentaje(h10.probMeta)}.`,
      "",
      `El colchón típico alcanzaba para unos ${fmtNumero.format(m.libertadMeses.p50)} meses de gasto. La habilidad marcaba ${fmtNumero.format(m.habilidad.p50)} sobre 100 y la salud/energía, ${fmtNumero.format(m.salud.p50)} sobre 100. Si esos dos números salieron bien, cuidálos: valen más que el resto.`,
    ];
    if (palanca) {
      lineas.push(
        "",
        `La palanca que más movía la aguja era «${palanca.nombre.toLowerCase()}»: ${palanca.deltaPatrimonio10 >= 0 ? "sumaba" : "restaba"} unos ${moneda(Math.abs(palanca.deltaPatrimonio10))} en la mediana a 10 años. Espero que hayas hecho algo con eso, y si no, todavía estás a tiempo.`,
      );
    }
    lineas.push(
      "",
      "Contame cómo salió. Y no te olvides de que los números eran una excusa: lo importante era decidir hoy.",
      "",
      "— Tu yo de antes",
    );
    return lineas.join("\n");
  });

  const copiarCarta = async () => {
    try {
      await navigator.clipboard.writeText(carta());
      setMensaje("Carta copiada.");
    } catch {
      setMensaje("No pude copiar: seleccioná el texto y copialo a mano.");
    }
  };

  // Geometría del gráfico de bandas (SVG propio, sin librerías).
  const grafico = createMemo(() => {
    const resultado = resultadoSel();
    if (!resultado) return null;
    const serie = resultado.serieAnual;
    const ancho = 720;
    const alto = 300;
    const margen = { izq: 12, der: 12, arr: 14, aba: 30 };
    const minY = Math.min(0, ...serie.map((p) => p.p10));
    const maxY = Math.max(...serie.map((p) => p.p90), base().metaPatrimonio);
    const rango = maxY - minY || 1;
    const x = (anio: number) =>
      margen.izq + (anio / 30) * (ancho - margen.izq - margen.der);
    const y = (valor: number) =>
      margen.arr + (1 - (valor - minY) / rango) * (alto - margen.arr - margen.aba);
    const banda =
      serie.map((p) => `${x(p.anio)},${y(p.p90)}`).join(" ") +
      " " +
      [...serie].reverse().map((p) => `${x(p.anio)},${y(p.p10)}`).join(" ");
    const mediana = serie.map((p) => `${x(p.anio)},${y(p.p50)}`).join(" ");
    return { ancho, alto, banda, mediana, x, y, minY, maxY };
  });

  const maxPalanca = createMemo(() =>
    Math.max(1, ...palancas().map((p) => Math.abs(p.deltaPatrimonio10))),
  );

  return (
    <main class="pagina">
      <header class="cabecera">
        <p class="antetitulo">Monte Carlo en tu navegador</p>
        <h1>FuturoLab</h1>
        <p class="bajada">
          Simulador personal de futuros: cuatro rumbos, miles de caminos, y los
          números sobre la mesa para decidir hoy.
        </p>
        <p class="aviso" role="note">
          Esto es un simulador de escenarios, no una bola de cristal: no predice
          el futuro ni es asesoramiento financiero. Los supuestos los ponés vos,
          y si los supuestos son fantasía, el resultado también.
        </p>
        <p class="privacidad">
          Privacidad local: sin cuenta, sin servidor, sin claves y sin
          rastreadores. Todo se calcula acá y se guarda solo en tu navegador.
        </p>
      </header>

      <section aria-labelledby="titulo-punto-partida" class="tarjeta">
        <h2 id="titulo-punto-partida">Tu punto de partida</h2>
        <p class="texto">
          Valores genéricos para empezar: cambialos por los tuyos. Nada de esto
          sale de tu navegador.
        </p>
        <div class="grilla-campos">
          <Campo id="edad" etiqueta="Edad (años)" valor={base().edad} min={16} max={90}
            onCambio={(v) => cambiarBase({ edad: v })} />
          <Campo id="ingreso" etiqueta="Ingreso mensual (€)" valor={base().ingresoMensual} min={0} paso={50}
            onCambio={(v) => cambiarBase({ ingresoMensual: v })} />
          <Campo id="gasto" etiqueta="Gasto mensual (€)" valor={base().gastoMensual} min={0} paso={50}
            onCambio={(v) => cambiarBase({ gastoMensual: v })} />
          <Campo id="ahorro" etiqueta="Ahorro actual (€)" valor={base().ahorroActual} paso={500}
            ayuda="El modelo supone 70 % invertido y 30 % en efectivo."
            onCambio={(v) => cambiarBase({ ahorroActual: v })} />
          <Campo id="aporte" etiqueta="Aporte mensual a inversión (€)" valor={base().aporteMensual} min={0} paso={25}
            onCambio={(v) => cambiarBase({ aporteMensual: v })} />
          <Campo id="estudio" etiqueta="Horas de estudio por semana" valor={base().horasEstudioSemana} min={0} max={40}
            onCambio={(v) => cambiarBase({ horasEstudioSemana: v })} />
          <Campo id="sueno" etiqueta="Horas de sueño por noche" valor={base().horasSueno} min={3} max={12} paso={0.5}
            onCambio={(v) => cambiarBase({ horasSueno: v })} />
          <Campo id="ejercicio" etiqueta="Sesiones de ejercicio por semana" valor={base().ejercicioSemana} min={0} max={7}
            onCambio={(v) => cambiarBase({ ejercicioSemana: v })} />
          <Campo id="riesgo" etiqueta="Tolerancia al riesgo (1 a 10)" valor={base().toleranciaRiesgo} min={1} max={10}
            ayuda="Mueve un poco el retorno esperado y la volatilidad."
            onCambio={(v) => cambiarBase({ toleranciaRiesgo: Math.min(10, Math.max(1, v)) })} />
          <Campo id="meta" etiqueta="Meta de patrimonio (€)" valor={base().metaPatrimonio} min={0} paso={5000}
            onCambio={(v) => cambiarBase({ metaPatrimonio: v })} />
        </div>

        <div class="fila-controles">
          <div class="campo">
            <label for="caminos">Caminos por escenario</label>
            <select
              id="caminos"
              value={caminos()}
              onChange={(e) => setCaminos(Number(e.currentTarget.value))}
            >
              <option value={1000}>1.000 (rápido)</option>
              <option value={2000}>2.000</option>
              <option value={5000}>5.000 (más fino)</option>
            </select>
          </div>
          <Campo id="semilla" etiqueta="Semilla (reproducible)" valor={semilla()}
            ayuda="Misma semilla y mismos datos: mismos resultados."
            onCambio={(v) => setSemilla(Math.trunc(v))} />
          <button type="button" class="boton-principal" onClick={simular}>
            Simular
          </button>
          <Show when={sucio()}>
            <p class="pendiente">Cambiaste datos: tocá Simular para recalcular.</p>
          </Show>
        </div>
        <p aria-live="polite" class="mensaje">{mensaje()}</p>
      </section>

      <section aria-labelledby="titulo-escenarios" class="tarjeta">
        <h2 id="titulo-escenarios">Los cuatro rumbos</h2>
        <div class="pestanas" role="tablist" aria-label="Escenarios">
          <For each={escenarios()}>
            {(escenario, i) => (
              <button
                type="button"
                role="tab"
                aria-selected={seleccionado() === i()}
                class={seleccionado() === i() ? "pestana activa" : "pestana"}
                onClick={() => {
                  setSeleccionado(i());
                  setSucio(true);
                }}
              >
                {escenario.nombre}
              </button>
            )}
          </For>
        </div>
        <p class="texto">{escenarios()[seleccionado()].descripcion}</p>
        <div class="grilla-campos">
          <Campo id="esc-crec-ingreso" etiqueta="Crecimiento del ingreso (% anual)"
            valor={escenarios()[seleccionado()].crecimientoIngresoAnual} paso={0.5}
            onCambio={(v) => cambiarEscenario(seleccionado(), { crecimientoIngresoAnual: v })} />
          <Campo id="esc-crec-gasto" etiqueta="Crecimiento del gasto (% anual)"
            valor={escenarios()[seleccionado()].crecimientoGastoAnual} paso={0.5}
            onCambio={(v) => cambiarEscenario(seleccionado(), { crecimientoGastoAnual: v })} />
          <Campo id="esc-estudio-extra" etiqueta="Horas de estudio extra por semana"
            valor={escenarios()[seleccionado()].horasEstudioExtra} min={0} max={30}
            onCambio={(v) => cambiarEscenario(seleccionado(), { horasEstudioExtra: v })} />
          <Campo id="esc-retorno" etiqueta="Retorno medio de la inversión (% anual)"
            valor={escenarios()[seleccionado()].retornoMedioAnual} paso={0.5}
            onCambio={(v) => cambiarEscenario(seleccionado(), { retornoMedioAnual: v })} />
          <Campo id="esc-volatilidad" etiqueta="Volatilidad (% anual)"
            valor={escenarios()[seleccionado()].volatilidadAnual} min={0} paso={1}
            ayuda="Cuánto se mueve el retorno: más volatilidad, banda más ancha."
            onCambio={(v) => cambiarEscenario(seleccionado(), { volatilidadAnual: v })} />
          <Campo id="esc-prob-salto" etiqueta="Probabilidad anual de salto de ingreso (%)"
            valor={escenarios()[seleccionado()].probSaltoAnual} min={0} max={100}
            onCambio={(v) => cambiarEscenario(seleccionado(), { probSaltoAnual: v })} />
          <Campo id="esc-salto" etiqueta="Salto de ingreso si sale bien (%)"
            valor={escenarios()[seleccionado()].saltoIngreso} paso={5}
            onCambio={(v) => cambiarEscenario(seleccionado(), { saltoIngreso: v })} />
          <Campo id="esc-prob-golpe" etiqueta="Probabilidad anual de golpe (%)"
            valor={escenarios()[seleccionado()].probGolpeAnual} min={0} max={100}
            onCambio={(v) => cambiarEscenario(seleccionado(), { probGolpeAnual: v })} />
          <Campo id="esc-golpe" etiqueta="Caída del ingreso en un año de golpe (%)"
            valor={escenarios()[seleccionado()].golpeIngreso} min={0} max={90} paso={5}
            onCambio={(v) => cambiarEscenario(seleccionado(), { golpeIngreso: v })} />
          <Campo id="esc-salud" etiqueta="Cambio de salud/energía (puntos por año)"
            valor={escenarios()[seleccionado()].cambioSaludAnual} min={-5} max={5} paso={0.5}
            onCambio={(v) => cambiarEscenario(seleccionado(), { cambioSaludAnual: v })} />
          <Campo id="esc-gasto-inicial" etiqueta="Cambio inicial del gasto (%)"
            valor={escenarios()[seleccionado()].cambioGastoInicial} paso={1}
            ayuda="Negativo si este rumbo gasta menos desde el arranque."
            onCambio={(v) => cambiarEscenario(seleccionado(), { cambioGastoInicial: v })} />
        </div>
      </section>

      <Show when={resultados().length > 0}>
        <section aria-labelledby="titulo-resultados" class="tarjeta">
          <h2 id="titulo-resultados">Resultados</h2>
          <div class="fila-controles">
            <span id="etiqueta-horizonte">Horizonte:</span>
            <div class="pestanas" role="group" aria-labelledby="etiqueta-horizonte">
              <For each={[1, 5, 10, 30]}>
                {(anios) => (
                  <button
                    type="button"
                    aria-pressed={horizonte() === anios}
                    class={horizonte() === anios ? "pestana activa" : "pestana"}
                    onClick={() => setHorizonte(anios)}
                  >
                    {anios} {anios === 1 ? "año" : "años"}
                  </button>
                )}
              </For>
            </div>
          </div>

          <div class="tabla-envoltura">
            <table>
              <caption>
                Mediana (percentil 50) de cada escenario a {horizonte()}{" "}
                {horizonte() === 1 ? "año" : "años"} y probabilidad de llegar a la
                meta de {moneda(base().metaPatrimonio)}.
              </caption>
              <thead>
                <tr>
                  <th scope="col">Escenario</th>
                  <th scope="col">Patrimonio</th>
                  <th scope="col">Ingreso / mes</th>
                  <th scope="col">Habilidad</th>
                  <th scope="col">Salud / energía</th>
                  <th scope="col">Libertad (meses)</th>
                  <th scope="col">Prob. de meta</th>
                </tr>
              </thead>
              <tbody>
                <For each={resultados()}>
                  {(resultado, i) => {
                    const h = () =>
                      resultado.horizontes.find((x) => x.anios === horizonte())!;
                    return (
                      <tr class={seleccionado() === i() ? "fila-activa" : undefined}>
                        <th scope="row">{resultado.escenario.nombre}</th>
                        <td>{moneda(h().metricas.patrimonio.p50)}</td>
                        <td>{moneda(h().metricas.ingresoMensual.p50)}</td>
                        <td>{fmtNumero.format(h().metricas.habilidad.p50)} / 100</td>
                        <td>{fmtNumero.format(h().metricas.salud.p50)} / 100</td>
                        <td>{fmtNumero.format(h().metricas.libertadMeses.p50)}</td>
                        <td>{porcentaje(h().probMeta)}</td>
                      </tr>
                    );
                  }}
                </For>
              </tbody>
            </table>
          </div>

          <Show when={horizonteSel()}>
            {(h) => (
              <div class="detalle">
                <h3>
                  {resultadoSel()?.escenario.nombre} a {h().anios}{" "}
                  {h().anios === 1 ? "año" : "años"} (tendrías {h().edad})
                </h3>
                <p class="texto">
                  Percentil 10 = camino flojo, 50 = el del medio, 90 = camino
                  bueno. La banda entre 10 y 90 es donde cayó el 80 % de los
                  caminos simulados.
                </p>
                <ul class="lista-percentiles">
                  <li>
                    Patrimonio: {moneda(h().metricas.patrimonio.p10)} ·{" "}
                    <strong>{moneda(h().metricas.patrimonio.p50)}</strong> ·{" "}
                    {moneda(h().metricas.patrimonio.p90)}
                  </li>
                  <li>
                    Ingreso mensual: {moneda(h().metricas.ingresoMensual.p10)} ·{" "}
                    <strong>{moneda(h().metricas.ingresoMensual.p50)}</strong> ·{" "}
                    {moneda(h().metricas.ingresoMensual.p90)}
                  </li>
                  <li>
                    Habilidad/carrera: {fmtNumero.format(h().metricas.habilidad.p10)} ·{" "}
                    <strong>{fmtNumero.format(h().metricas.habilidad.p50)}</strong> ·{" "}
                    {fmtNumero.format(h().metricas.habilidad.p90)} sobre 100
                  </li>
                  <li>
                    Salud/energía: {fmtNumero.format(h().metricas.salud.p10)} ·{" "}
                    <strong>{fmtNumero.format(h().metricas.salud.p50)}</strong> ·{" "}
                    {fmtNumero.format(h().metricas.salud.p90)} sobre 100
                  </li>
                  <li>
                    Libertad (colchón): {fmtNumero.format(h().metricas.libertadMeses.p10)} ·{" "}
                    <strong>{fmtNumero.format(h().metricas.libertadMeses.p50)}</strong> ·{" "}
                    {fmtNumero.format(h().metricas.libertadMeses.p90)} meses de gasto
                  </li>
                  <li>
                    Probabilidad de llegar a {moneda(base().metaPatrimonio)}:{" "}
                    <strong>{porcentaje(h().probMeta)}</strong>
                  </li>
                </ul>
              </div>
            )}
          </Show>

          <Show when={grafico()}>
            {(g) => (
              <figure class="grafico">
                <figcaption>
                  Patrimonio en el tiempo, escenario «
                  {resultadoSel()?.escenario.nombre}»: banda entre percentil 10 y
                  90, línea del medio en percentil 50, punteada la meta.
                </figcaption>
                <svg
                  viewBox={`0 0 ${g().ancho} ${g().alto}`}
                  role="img"
                  aria-label={`Gráfico de bandas del patrimonio a 30 años para ${resultadoSel()?.escenario.nombre}. La mediana a 30 años es ${moneda(resultadoSel()!.serieAnual[30].p50)}.`}
                >
                  <polygon points={g().banda} class="banda" />
                  <polyline points={g().mediana} class="mediana" fill="none" />
                  <line
                    x1={g().x(0)}
                    x2={g().x(30)}
                    y1={g().y(base().metaPatrimonio)}
                    y2={g().y(base().metaPatrimonio)}
                    class="linea-meta"
                  />
                  <line
                    x1={g().x(0)}
                    x2={g().x(30)}
                    y1={g().y(0)}
                    y2={g().y(0)}
                    class="linea-cero"
                  />
                  <For each={[0, 1, 5, 10, 20, 30]}>
                    {(anio) => (
                      <text x={g().x(anio)} y={g().alto - 8} text-anchor="middle" class="eje">
                        {anio === 0 ? "hoy" : `${anio} años`}
                      </text>
                    )}
                  </For>
                  <text x={g().x(30)} y={g().y(g().maxY) + 12} text-anchor="end" class="eje">
                    {moneda(g().maxY)}
                  </text>
                  <text x={g().x(30)} y={g().y(g().minY) - 4} text-anchor="end" class="eje">
                    {moneda(g().minY)}
                  </text>
                </svg>
              </figure>
            )}
          </Show>
        </section>

        <section aria-labelledby="titulo-sensibilidad" class="tarjeta">
          <h2 id="titulo-sensibilidad">Qué palanca mueve más la aguja</h2>
          <p class="texto">
            Para el escenario «{escenarios()[seleccionado()].nombre}»: cada
            palanca se prueba sola, con la misma semilla, y se compara la
            mediana de patrimonio a 10 años contra la corrida base.
          </p>
          <ul class="palancas">
            <For each={palancas()}>
              {(palanca) => (
                <li>
                  <div class="palanca-texto">
                    <strong>{palanca.nombre}</strong>
                    <span>{palanca.detalle}</span>
                  </div>
                  <div
                    class="barra"
                    role="img"
                    aria-label={`${palanca.nombre}: ${palanca.deltaPatrimonio10 >= 0 ? "suma" : "resta"} ${moneda(Math.abs(palanca.deltaPatrimonio10))} en la mediana a 10 años y ${palanca.deltaSalud10 >= 0 ? "suma" : "resta"} ${Math.abs(palanca.deltaSalud10).toFixed(1)} puntos de salud.`}
                  >
                    <div
                      class={palanca.deltaPatrimonio10 >= 0 ? "relleno positivo" : "relleno negativo"}
                      style={{
                        width: `${Math.max(2, (Math.abs(palanca.deltaPatrimonio10) / maxPalanca()) * 100)}%`,
                      }}
                    />
                  </div>
                  <div class="palanca-numeros">
                    {palanca.deltaPatrimonio10 >= 0 ? "+" : "−"}
                    {moneda(Math.abs(palanca.deltaPatrimonio10))} · salud{" "}
                    {palanca.deltaSalud10 >= 0 ? "+" : "−"}
                    {Math.abs(palanca.deltaSalud10).toFixed(1)}
                  </div>
                </li>
              )}
            </For>
          </ul>
        </section>

        <section aria-labelledby="titulo-carta" class="tarjeta">
          <h2 id="titulo-carta">Carta a tu yo de dentro de 10 años</h2>
          <p class="texto">
            Se arma acá, con una plantilla y tus números. Sin inteligencia
            artificial y sin que el texto salga de tu navegador.
          </p>
          <pre class="carta">{carta()}</pre>
          <button type="button" onClick={copiarCarta}>
            Copiar la carta
          </button>
        </section>
      </Show>

      <section aria-labelledby="titulo-guardados" class="tarjeta">
        <h2 id="titulo-guardados">Guardar, exportar, borrar</h2>
        <div class="fila-controles">
          <div class="campo">
            <label for="nombre-guardado">Nombre para guardar esta configuración</label>
            <input
              id="nombre-guardado"
              type="text"
              value={nombreGuardado()}
              placeholder="Ej.: plan tranquilo"
              onInput={(e) => setNombreGuardado(e.currentTarget.value)}
            />
          </div>
          <button type="button" onClick={guardarEscenario}>
            Guardar con nombre
          </button>
        </div>
        <Show
          when={guardados().length > 0}
          fallback={<p class="texto">Todavía no guardaste ninguna configuración.</p>}
        >
          <ul class="guardados">
            <For each={guardados()}>
              {(guardado) => (
                <li>
                  <span>
                    <strong>{guardado.nombre}</strong>{" "}
                    <small>
                      ({new Date(guardado.fecha).toLocaleDateString("es-ES")})
                    </small>
                  </span>
                  <span class="acciones">
                    <button type="button" onClick={() => cargarGuardado(guardado)}>
                      Cargar
                    </button>
                    <button type="button" onClick={() => borrarGuardado(guardado.nombre)}>
                      Borrar
                    </button>
                  </span>
                </li>
              )}
            </For>
          </ul>
        </Show>
        <div class="fila-controles">
          <button type="button" onClick={exportar}>
            Exportar JSON
          </button>
          <button type="button" onClick={() => inputImportar?.click()}>
            Importar JSON
          </button>
          <input
            ref={inputImportar}
            type="file"
            accept="application/json,.json"
            class="oculto"
            aria-label="Elegir archivo JSON para importar"
            onChange={(e) => {
              const archivo = e.currentTarget.files?.[0];
              if (archivo) void importar(archivo);
              e.currentTarget.value = "";
            }}
          />
          <Show
            when={confirmandoBorrado()}
            fallback={
              <button
                type="button"
                class="boton-peligro"
                onClick={() => setConfirmandoBorrado(true)}
              >
                Borrar todos mis datos
              </button>
            }
          >
            <span class="confirmacion">
              ¿Seguro? Se borra la configuración y lo guardado de este navegador.
              <button type="button" class="boton-peligro" onClick={borrarTodo}>
                Sí, borrar todo
              </button>
              <button type="button" onClick={() => setConfirmandoBorrado(false)}>
                Cancelar
              </button>
            </span>
          </Show>
        </div>
      </section>

      <footer class="pie">
        <p>
          Cómo funciona el modelo, en criollo: cada camino avanza mes a mes
          durante 30 años. El ingreso puede pegar saltos o comerse golpes, la
          inversión rinde con ruido, la habilidad crece con las horas de
          estudio y la salud responde al sueño, al ejercicio y al ritmo que
          elijas. Miles de caminos después, miramos los percentiles. Los
          supuestos son editables justamente porque nadie sabe el futuro:
          probá qué pasa si sos más pesimista, o más optimista, y fijate qué
          decisiones aguantan en los dos mundos.
        </p>
      </footer>
    </main>
  );
}
