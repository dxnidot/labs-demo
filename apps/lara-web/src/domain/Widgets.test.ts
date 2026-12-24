import { describe, expect, it } from "vitest";
import { totalInversiones } from "./Inversiones";
import { aplicarComando, colocarWidget, type IdWidget } from "./Widgets";

const orden: IdWidget[] = ["cifras", "grafica", "movimientos"];

describe("orden de widgets", () => {
  it("agrega al final sin duplicar y quita", () => {
    expect(aplicarComando(orden, { accion: "agregar", widgets: ["total", "cifras"] })).toEqual([...orden, "total"]);
    expect(aplicarComando(orden, { accion: "quitar", widgets: ["grafica", "total"] })).toEqual(["cifras", "movimientos"]);
  });

  it("arriba y abajo respetan el orden en que se nombran", () => {
    expect(
      aplicarComando(orden, { accion: "agregar", widgets: ["total", "movimientos"], posicion: "arriba" }),
    ).toEqual(["total", "movimientos", "cifras", "grafica"]);
    expect(aplicarComando(orden, { accion: "mover", widgets: ["cifras"], posicion: "abajo" })).toEqual([
      "grafica",
      "movimientos",
      "cifras",
    ]);
  });

  it("colocar acota el índice", () => {
    expect(colocarWidget(orden, "movimientos", -3)).toEqual(["movimientos", "cifras", "grafica"]);
    expect(colocarWidget(orden, "total", 99)).toEqual([...orden, "total"]);
  });

  it("el total suma en pesos y lo expresa también en dólares", () => {
    const resumen = { mxn: 42300, usd: 1850, tipoCambio: 17.5, tipoCambioDeEjemplo: true };
    expect(totalInversiones(resumen)).toEqual({ pesos: 74675, dolares: 74675 / 17.5 });
  });
});
