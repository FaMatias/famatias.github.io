// Motor de simulación de FuturoLab.
// Todo corre en el navegador: sin servidor, sin claves y sin enviar datos a ningún lado.
// Es un modelo de escenarios con supuestos editables, no una predicción.

export interface BaseInputs {
  edad: number;
  ingresoMensual: number;
  gastoMensual: number;
  ahorroActual: number;
  aporteMensual: number;
  horasEstudioSemana: number;
  horasSueno: number;
  ejercicioSemana: number; // sesiones por semana
  toleranciaRiesgo: number; // 1 a 10
  metaPatrimonio: number;
}

export interface ScenarioParams {
  id: string;
  nombre: string;
  descripcion: string;
  crecimientoIngresoAnual: number; // %
  crecimientoGastoAnual: number; // %
  horasEstudioExtra: number; // se suma a las horas base
  retornoMedioAnual: number; // %
  volatilidadAnual: number; // %
  probSaltoAnual: number; // % de un salto de ingreso en el año (ascenso, proyecto que sale bien)
  saltoIngreso: number; // % que sube el ingreso si hay salto
  probGolpeAnual: number; // % de un golpe (meses flojos, gasto grande, proyecto que no sale)
  golpeIngreso: number; // % que baja el ingreso durante ese año si hay golpe
  cambioSaludAnual: number; // puntos de salud/energía por año, de -5 a 5
  cambioGastoInicial: number; // % sobre el gasto al empezar (ej. bajar ritmo y gastar menos, o invertir en formarse)
}

export interface Snapshot {
  patrimonio: number;
  ingresoMensual: number;
  habilidad: number; // 0 a 100
  salud: number; // 0 a 100
  libertadMeses: number; // meses de gasto cubiertos por el patrimonio
}

export type MetricKey = keyof Snapshot;

export interface Percentiles {
  p10: number;
  p50: number;
  p90: number;
}

export interface HorizonResult {
  anios: number;
  edad: number;
  metricas: Record<MetricKey, Percentiles>;
  probMeta: number; // 0 a 1, patrimonio >= meta
}

export interface ScenarioResult {
  escenario: ScenarioParams;
  horizontes: HorizonResult[];
  // Serie anual de patrimonio para el gráfico de bandas.
  serieAnual: { anio: number; p10: number; p50: number; p90: number }[];
}

export const HORIZONTES = [1, 5, 10, 30] as const;

export const BASE_POR_DEFECTO: BaseInputs = {
  edad: 35,
  ingresoMensual: 2000,
  gastoMensual: 1500,
  ahorroActual: 10000,
  aporteMensual: 300,
  horasEstudioSemana: 3,
  horasSueno: 7,
  ejercicioSemana: 2,
  toleranciaRiesgo: 5,
  metaPatrimonio: 100000,
};

export const ESCENARIOS_POR_DEFECTO: ScenarioParams[] = [
  {
    id: "seguir",
    nombre: "Seguir igual",
    descripcion: "Mismo rumbo: ingreso y gasto crecen parecido, sin saltos grandes.",
    crecimientoIngresoAnual: 2,
    crecimientoGastoAnual: 2,
    horasEstudioExtra: 0,
    retornoMedioAnual: 4,
    volatilidadAnual: 8,
    probSaltoAnual: 5,
    saltoIngreso: 10,
    probGolpeAnual: 8,
    golpeIngreso: 15,
    cambioSaludAnual: 0,
    cambioGastoInicial: 0,
  },
  {
    id: "estudiar",
    nombre: "Estudiar y cambiar de rumbo",
    descripcion: "Más horas de estudio al principio; el ingreso tarda, pero puede pegar un salto.",
    crecimientoIngresoAnual: 3,
    crecimientoGastoAnual: 2,
    horasEstudioExtra: 6,
    retornoMedioAnual: 4,
    volatilidadAnual: 8,
    probSaltoAnual: 12,
    saltoIngreso: 20,
    probGolpeAnual: 8,
    golpeIngreso: 15,
    cambioSaludAnual: -0.5,
    cambioGastoInicial: 3,
  },
  {
    id: "emprender",
    nombre: "Proyecto propio",
    descripcion: "Techo más alto y piso más bajo: más volatilidad en ingreso y retorno.",
    crecimientoIngresoAnual: 4,
    crecimientoGastoAnual: 2.5,
    horasEstudioExtra: 3,
    retornoMedioAnual: 6,
    volatilidadAnual: 18,
    probSaltoAnual: 15,
    saltoIngreso: 30,
    probGolpeAnual: 20,
    golpeIngreso: 35,
    cambioSaludAnual: -1,
    cambioGastoInicial: 8,
  },
  {
    id: "cuidarse",
    nombre: "Bajar el ritmo y cuidarse",
    descripcion: "Menos ingreso y menos gasto, más sueño y ejercicio: la salud sube.",
    crecimientoIngresoAnual: 1,
    crecimientoGastoAnual: 1.5,
    horasEstudioExtra: 1,
    retornoMedioAnual: 3.5,
    volatilidadAnual: 6,
    probSaltoAnual: 4,
    saltoIngreso: 8,
    probGolpeAnual: 5,
    golpeIngreso: 10,
    cambioSaludAnual: 1.5,
    cambioGastoInicial: -10,
  },
];

// Generador pseudoaleatorio con semilla (mulberry32): misma semilla, mismos caminos.
export function crearRng(semilla: number): () => number {
  let estado = semilla >>> 0;
  return () => {
    estado = (estado + 0x6d2b79f5) >>> 0;
    let t = estado;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function normal(rng: () => number): number {
  // Box-Muller, con guarda para no tomar log(0).
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export function percentil(valoresOrdenados: number[], p: number): number {
  if (valoresOrdenados.length === 0) return 0;
  if (valoresOrdenados.length === 1) return valoresOrdenados[0];
  const pos = (valoresOrdenados.length - 1) * p;
  const bajo = Math.floor(pos);
  const alto = Math.ceil(pos);
  if (bajo === alto) return valoresOrdenados[bajo];
  const fraccion = pos - bajo;
  return valoresOrdenados[bajo] * (1 - fraccion) + valoresOrdenados[alto] * fraccion;
}

function percentilesDe(valores: number[]): Percentiles {
  const ordenados = [...valores].sort((a, b) => a - b);
  return {
    p10: percentil(ordenados, 0.1),
    p50: percentil(ordenados, 0.5),
    p90: percentil(ordenados, 0.9),
  };
}

const limitar = (valor: number, min: number, max: number) =>
  Math.min(max, Math.max(min, valor));

export interface OpcionesSimulacion {
  caminos: number;
  semilla: number;
}

/**
 * Corre un Monte Carlo mensual hasta 30 años para un escenario.
 * Dos bolsillos: efectivo (sin retorno) e invertido (con retorno y volatilidad).
 * El aporte mensual mueve plata del efectivo al invertido; el excedente
 * ingreso-gasto entra al efectivo. Si el gasto supera al ingreso, se
 * descuenta primero del efectivo y después del invertido.
 */
export function simularEscenario(
  base: BaseInputs,
  escenario: ScenarioParams,
  opciones: OpcionesSimulacion,
): ScenarioResult {
  const caminos = Math.max(10, Math.floor(opciones.caminos));
  const rng = crearRng(opciones.semilla);
  const mesesTotales = 30 * 12;

  // La tolerancia al riesgo mueve un poco el retorno esperado y la volatilidad.
  const ajusteRiesgo = base.toleranciaRiesgo - 5;
  const retornoMedio = escenario.retornoMedioAnual + ajusteRiesgo * 0.3;
  const volatilidad = escenario.volatilidadAnual * (0.7 + base.toleranciaRiesgo * 0.06);
  const retornoMensualMedio = retornoMedio / 100 / 12;
  const volatilidadMensual = volatilidad / 100 / Math.sqrt(12);

  const horasEstudio = Math.max(0, base.horasEstudioSemana + escenario.horasEstudioExtra);
  // Salud de partida según sueño y ejercicio: 7-8 h y 3 sesiones es lo "ideal" del modelo.
  const saludInicial = limitar(
    62 + (base.horasSueno - 7) * 6 + base.ejercicioSemana * 4,
    20,
    95,
  );
  const habilidadInicial = 40;

  // Snapshots por horizonte y serie anual de patrimonio.
  const porHorizonte = new Map<number, Snapshot[]>();
  for (const h of HORIZONTES) porHorizonte.set(h, []);
  const patrimonioPorAnio: number[][] = Array.from({ length: 31 }, () => []);

  for (let camino = 0; camino < caminos; camino++) {
    let efectivo = base.ahorroActual * 0.3;
    let invertido = base.ahorroActual * 0.7;
    let ingreso = base.ingresoMensual;
    let gasto = base.gastoMensual * (1 + escenario.cambioGastoInicial / 100);
    let habilidad = habilidadInicial;
    let salud = saludInicial;
    let golpeMesesRestantes = 0;
    let factorGolpe = 1;

    patrimonioPorAnio[0].push(efectivo + invertido);

    for (let mes = 1; mes <= mesesTotales; mes++) {
      const esInicioDeAnio = (mes - 1) % 12 === 0;
      if (esInicioDeAnio && mes > 1) {
        ingreso *= 1 + escenario.crecimientoIngresoAnual / 100;
        gasto *= 1 + escenario.crecimientoGastoAnual / 100;
      }
      if (esInicioDeAnio) {
        // Salto de carrera: la habilidad acumulada empuja la probabilidad.
        const probSalto = limitar(
          escenario.probSaltoAnual / 100 + (habilidad - 40) / 400,
          0,
          0.9,
        );
        if (rng() < probSalto) {
          ingreso *= 1 + escenario.saltoIngreso / 100;
        }
        if (rng() < escenario.probGolpeAnual / 100) {
          golpeMesesRestantes = 12;
          factorGolpe = 1 - escenario.golpeIngreso / 100;
        }
      }

      const ingresoDelMes = golpeMesesRestantes > 0 ? ingreso * factorGolpe : ingreso;
      if (golpeMesesRestantes > 0) golpeMesesRestantes--;

      // Retorno del bolsillo invertido.
      const retornoMes = retornoMensualMedio + volatilidadMensual * normal(rng);
      invertido *= 1 + Math.max(retornoMes, -0.6);

      // Flujo del mes.
      efectivo += ingresoDelMes - gasto;
      const aporte = Math.min(base.aporteMensual, Math.max(efectivo, 0));
      efectivo -= aporte;
      invertido += aporte;
      if (efectivo < 0) {
        // El déficit sale del invertido; si tampoco alcanza, queda deuda (negativo).
        invertido += efectivo;
        efectivo = 0;
      }

      // Habilidad: crece con el estudio, con rendimientos decrecientes, y se oxida un poco.
      const ganancia = (horasEstudio * 0.55) / (1 + habilidad / 45);
      habilidad = limitar(habilidad + ganancia / 12 - 0.06, 0, 100);

      // Salud: deriva del escenario, desgaste con la edad y ruido con vuelta a la media.
      const edadActual = base.edad + mes / 12;
      const desgasteEdad = edadActual > 50 ? 0.35 : edadActual > 40 ? 0.15 : 0;
      salud +=
        (escenario.cambioSaludAnual - desgasteEdad) / 12 +
        (saludInicial - salud) * 0.004 +
        normal(rng) * 0.35;
      salud = limitar(salud, 5, 100);

      if (mes % 12 === 0) {
        const anio = mes / 12;
        patrimonioPorAnio[anio].push(efectivo + invertido);
        if ((HORIZONTES as readonly number[]).includes(anio)) {
          porHorizonte.get(anio)!.push({
            patrimonio: efectivo + invertido,
            ingresoMensual: ingresoDelMes,
            habilidad,
            salud,
            libertadMeses: gasto > 0 ? limitar((efectivo + invertido) / gasto, -24, 600) : 0,
          });
        }
      }
    }
  }

  const horizontes: HorizonResult[] = HORIZONTES.map((anios) => {
    const snaps = porHorizonte.get(anios)!;
    const metricas = {} as Record<MetricKey, Percentiles>;
    (Object.keys(snaps[0]) as MetricKey[]).forEach((clave) => {
      metricas[clave] = percentilesDe(snaps.map((s) => s[clave]));
    });
    const llegan = snaps.filter((s) => s.patrimonio >= base.metaPatrimonio).length;
    return {
      anios,
      edad: base.edad + anios,
      metricas,
      probMeta: snaps.length ? llegan / snaps.length : 0,
    };
  });

  const serieAnual = patrimonioPorAnio.map((valores, anio) => {
    const p = percentilesDe(valores);
    return { anio, p10: p.p10, p50: p.p50, p90: p.p90 };
  });

  return { escenario, horizontes, serieAnual };
}

export function simularTodos(
  base: BaseInputs,
  escenarios: ScenarioParams[],
  opciones: OpcionesSimulacion,
): ScenarioResult[] {
  // Misma semilla base para cada escenario, corrida para que no sean caminos idénticos:
  // así la comparación es justa pero cada escenario tiene su propio azar.
  return escenarios.map((escenario, i) =>
    simularEscenario(base, escenario, {
      caminos: opciones.caminos,
      semilla: opciones.semilla + i * 7919,
    }),
  );
}

export interface PalancaSensibilidad {
  nombre: string;
  detalle: string;
  deltaPatrimonio10: number; // cambio en la mediana a 10 años
  deltaSalud10: number;
}

/**
 * Sensibilidad de a una palanca por vez: corre el escenario elegido con un
 * cambio chico y compara la mediana a 10 años contra la corrida base.
 * Usa la misma semilla para que la diferencia sea del cambio, no del azar.
 */
export function analisisSensibilidad(
  base: BaseInputs,
  escenario: ScenarioParams,
  semilla: number,
  caminos = 800,
): PalancaSensibilidad[] {
  const referencia = simularEscenario(base, escenario, { caminos, semilla });
  const ref10 = referencia.horizontes.find((h) => h.anios === 10)!;

  const variantes: { nombre: string; detalle: string; base: BaseInputs; escenario: ScenarioParams }[] = [
    {
      nombre: "Aportar 100 más por mes",
      detalle: "El aporte mensual sube 100.",
      base: { ...base, aporteMensual: base.aporteMensual + 100 },
      escenario,
    },
    {
      nombre: "Gastar 10% menos",
      detalle: "El gasto mensual baja un 10%.",
      base: { ...base, gastoMensual: base.gastoMensual * 0.9 },
      escenario,
    },
    {
      nombre: "Ganar 10% más",
      detalle: "El ingreso mensual sube un 10% desde hoy.",
      base: { ...base, ingresoMensual: base.ingresoMensual * 1.1 },
      escenario,
    },
    {
      nombre: "Estudiar 3 h más por semana",
      detalle: "Tres horas semanales extra de estudio.",
      base: { ...base, horasEstudioSemana: base.horasEstudioSemana + 3 },
      escenario,
    },
    {
      nombre: "Retorno 1 punto más",
      detalle: "El retorno medio anual sube 1 punto (con la misma volatilidad).",
      base,
      escenario: { ...escenario, retornoMedioAnual: escenario.retornoMedioAnual + 1 },
    },
    {
      nombre: "Dormir y moverse más",
      detalle: "Una hora más de sueño y una sesión más de ejercicio por semana.",
      base: {
        ...base,
        horasSueno: Math.min(base.horasSueno + 1, 9),
        ejercicioSemana: base.ejercicioSemana + 1,
      },
      escenario: { ...escenario, cambioSaludAnual: escenario.cambioSaludAnual + 0.5 },
    },
  ];

  return variantes
    .map((variante) => {
      const resultado = simularEscenario(variante.base, variante.escenario, {
        caminos,
        semilla,
      });
      const h10 = resultado.horizontes.find((h) => h.anios === 10)!;
      return {
        nombre: variante.nombre,
        detalle: variante.detalle,
        deltaPatrimonio10: h10.metricas.patrimonio.p50 - ref10.metricas.patrimonio.p50,
        deltaSalud10: h10.metricas.salud.p50 - ref10.metricas.salud.p50,
      };
    })
    .sort((a, b) => Math.abs(b.deltaPatrimonio10) - Math.abs(a.deltaPatrimonio10));
}
