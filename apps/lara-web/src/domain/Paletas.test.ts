import { describe, expect, it } from "vitest";
import { contraste, mezclar } from "./Color";
import { generarPaleta, matizDe, nombreDeColor, type Modo, type Tono } from "./Paletas";

const vidrio: Record<Modo, number> = { claro: 0.74, oscuro: 0.06 };
const tonos: Tono[] = ["pastel", "normal", "intenso"];
const modos: Modo[] = ["claro", "oscuro"];

/** Fallos de contraste de una paleta, medidos contra todos sus fondos. */
function fallos(variables: Record<string, string>, modo: Modo): string[] {
  const blanco = "#ffffff";
  const base = [variables.fondo, variables["brillo-1"], variables["brillo-2"]];
  const fondos = [
    ...base,
    ...base.map((fondo) => mezclar(blanco, fondo, vidrio[modo])),
    variables.superficie,
    variables.suave,
  ];
  const texto = ["tinta", "tinta-2", "acento-texto", "acento-2", "exito", "aviso", "peligro"];
  const graficos = ["control", "serie-3", "serie-4", "serie-5"];
  const malos = (nombres: string[], minimo: number) =>
    nombres.filter((nombre) => fondos.some((fondo) => contraste(variables[nombre], fondo) < minimo));
  const sobreRelleno = ["acento", "acento-hover"].filter(
    (relleno) => contraste(variables["acento-ink"], variables[relleno]) < 4.5,
  );
  return [...malos(texto, 4.5), ...malos(graficos, 3), ...sobreRelleno];
}

describe("paletas generadas", () => {
  it.each(tonos)("cumplen el contraste en los 360 matices, tono %s, en ambos modos", (tono) => {
    const errores: string[] = [];
    for (let matiz = 0; matiz < 360; matiz += 1) {
      const paleta = generarPaleta(matiz, tono);
      for (const modo of modos) {
        errores.push(...fallos(paleta[modo], modo).map((nombre) => `${matiz} ${modo} ${nombre}`));
      }
    }
    expect(errores).toEqual([]);
  });

  it("el tono pastel rellena claro y escribe con una variante legible", () => {
    const { claro } = generarPaleta(222, "pastel");
    expect(claro.acento).not.toBe(claro["acento-texto"]);
  });

  it("nombra la paleta elegida con su tono", () => {
    expect(nombreDeColor({ paleta: "libre", matiz: 10, tono: "pastel" })).toBe("Personalizado pastel");
    expect(nombreDeColor({ paleta: "azul", matiz: 10, tono: "intenso" })).toBe("Azul");
    expect(matizDe({ paleta: "rojo", matiz: 10, tono: "normal" })).toBe(355);
  });
});
