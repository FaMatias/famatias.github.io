import { describe, expect, it } from "vitest";
import {
  BASE_POR_DEFECTO,
  ESCENARIOS_POR_DEFECTO,
  analisisSensibilidad,
  crearRng,
  percentil,
  simularEscenario,
  simularTodos,
} from "../src/engine";

const seguir = ESCENARIOS_POR_DEFECTO[0];

describe("percentil", () => {
  it("interpola entre valores", () => {
    const valores = [0, 10, 20, 30, 40];
    expect(percentil(valores, 0)).toBe(0);
    expect(percentil(valores, 0.5)).toBe(20);
    expect(percentil(valores, 0.9)).toBeCloseTo(36);
    expect(percentil(valores, 1)).toBe(40);
  });

  it("aguanta listas de uno o vacías", () => {
    expect(percentil([7], 0.5)).toBe(7);
    expect(percentil([], 0.5)).toBe(0);
  });
});

describe("crearRng", () => {
  it("con la misma semilla da la misma secuencia", () => {
    const a = crearRng(42);
    const b = crearRng(42);
    const secuenciaA = [a(), a(), a(), a()];
    const secuenciaB = [b(), b(), b(), b()];
    expect(secuenciaA).toEqual(secuenciaB);
    for (const valor of secuenciaA) {
      expect(valor).toBeGreaterThanOrEqual(0);
      expect(valor).toBeLessThan(1);
    }
  });

  it("con otra semilla da otra secuencia", () => {
    expect(crearRng(1)()).not.toBe(crearRng(2)());
  });
});

describe("simularEscenario", () => {
  it("es determinista con la misma semilla", () => {
    const uno = simularEscenario(BASE_POR_DEFECTO, seguir, { caminos: 300, semilla: 123 });
    const dos = simularEscenario(BASE_POR_DEFECTO, seguir, { caminos: 300, semilla: 123 });
    expect(uno.horizontes).toEqual(dos.horizontes);
    expect(uno.serieAnual).toEqual(dos.serieAnual);
  });

  it("devuelve los horizontes 1, 5, 10 y 30 con percentiles ordenados", () => {
    const resultado = simularEscenario(BASE_POR_DEFECTO, seguir, {
      caminos: 400,
      semilla: 7,
    });
    expect(resultado.horizontes.map((h) => h.anios)).toEqual([1, 5, 10, 30]);
    expect(resultado.serieAnual).toHaveLength(31);
    for (const horizonte of resultado.horizontes) {
      for (const metrica of Object.values(horizonte.metricas)) {
        expect(metrica.p10).toBeLessThanOrEqual(metrica.p50);
        expect(metrica.p50).toBeLessThanOrEqual(metrica.p90);
      }
      expect(horizonte.probMeta).toBeGreaterThanOrEqual(0);
      expect(horizonte.probMeta).toBeLessThanOrEqual(1);
    }
  });

  it("monotonía: aportar más no baja la mediana de patrimonio", () => {
    const poco = simularEscenario(
      { ...BASE_POR_DEFECTO, aporteMensual: 0 },
      seguir,
      { caminos: 600, semilla: 99 },
    );
    const mucho = simularEscenario(
      { ...BASE_POR_DEFECTO, aporteMensual: 600 },
      seguir,
      { caminos: 600, semilla: 99 },
    );
    const p50 = (r: typeof poco) =>
      r.horizontes.find((h) => h.anios === 10)!.metricas.patrimonio.p50;
    expect(p50(mucho)).toBeGreaterThan(p50(poco));
  });

  it("monotonía: gastar menos deja más patrimonio que gastar más", () => {
    const austero = simularEscenario(
      { ...BASE_POR_DEFECTO, gastoMensual: 1000 },
      seguir,
      { caminos: 600, semilla: 5 },
    );
    const gastador = simularEscenario(
      { ...BASE_POR_DEFECTO, gastoMensual: 1900 },
      seguir,
      { caminos: 600, semilla: 5 },
    );
    const p50 = (r: typeof austero) =>
      r.horizontes.find((h) => h.anios === 10)!.metricas.patrimonio.p50;
    expect(p50(austero)).toBeGreaterThan(p50(gastador));
  });

  it("estudiar más sube la habilidad a 10 años", () => {
    const sinEstudio = simularEscenario(
      { ...BASE_POR_DEFECTO, horasEstudioSemana: 0 },
      seguir,
      { caminos: 300, semilla: 3 },
    );
    const conEstudio = simularEscenario(
      { ...BASE_POR_DEFECTO, horasEstudioSemana: 10 },
      seguir,
      { caminos: 300, semilla: 3 },
    );
    const habilidad = (r: typeof sinEstudio) =>
      r.horizontes.find((h) => h.anios === 10)!.metricas.habilidad.p50;
    expect(habilidad(conEstudio)).toBeGreaterThan(habilidad(sinEstudio));
  });

  it("una meta imposible tiene probabilidad cero y una trivial, uno", () => {
    const imposible = simularEscenario(
      { ...BASE_POR_DEFECTO, metaPatrimonio: 100_000_000 },
      seguir,
      { caminos: 200, semilla: 11 },
    );
    const trivial = simularEscenario(
      { ...BASE_POR_DEFECTO, metaPatrimonio: -1_000_000 },
      seguir,
      { caminos: 200, semilla: 11 },
    );
    expect(imposible.horizontes[2].probMeta).toBe(0);
    expect(trivial.horizontes[2].probMeta).toBe(1);
  });
});

describe("simularTodos y sensibilidad", () => {
  it("corre los cuatro escenarios", () => {
    const resultados = simularTodos(BASE_POR_DEFECTO, ESCENARIOS_POR_DEFECTO, {
      caminos: 200,
      semilla: 2026,
    });
    expect(resultados).toHaveLength(4);
    expect(resultados.map((r) => r.escenario.id)).toEqual([
      "seguir",
      "estudiar",
      "emprender",
      "cuidarse",
    ]);
  });

  it("la sensibilidad devuelve palancas ordenadas por impacto", () => {
    const palancas = analisisSensibilidad(BASE_POR_DEFECTO, seguir, 42, 400);
    expect(palancas.length).toBeGreaterThanOrEqual(5);
    for (let i = 1; i < palancas.length; i++) {
      expect(Math.abs(palancas[i - 1].deltaPatrimonio10)).toBeGreaterThanOrEqual(
        Math.abs(palancas[i].deltaPatrimonio10),
      );
    }
    // Ganar 10% más o gastar 10% menos tienen que mover la aguja para arriba.
    const ganarMas = palancas.find((p) => p.nombre.includes("Ganar"));
    expect(ganarMas?.deltaPatrimonio10).toBeGreaterThan(0);
  });
});
