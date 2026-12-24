// MOCK: pruebas del intérprete de reglas fijas.
import { describe, expect, it } from "vitest";
import { MockInterpreteComandosAdapter } from "./MockInterpreteComandosAdapter";

const interprete = new MockInterpreteComandosAdapter();

describe("intérprete de órdenes sobre widgets", () => {
  it.each([
    [
      "ponme en Finanzas el widget de trading USA y MX y el total",
      { accion: "agregar", widgets: ["trading-usa", "trading-mx", "total"], posicion: undefined },
    ],
    ["quita el total", { accion: "quitar", widgets: ["total"], posicion: undefined }],
    ["pon trading MX arriba", { accion: "agregar", widgets: ["trading-mx"], posicion: "arriba" }],
    ["Agrega trading, por favor", { accion: "agregar", widgets: ["trading-mx", "trading-usa"], posicion: undefined }],
    ["baja los próximos pagos", { accion: "mover", widgets: ["proximos-pagos"], posicion: "abajo" }],
    ["quita el próximo pago y la gráfica", { accion: "quitar", widgets: ["proximo-pago", "grafica"], posicion: undefined }],
  ])("reconoce «%s»", (texto, comando) => {
    expect(interprete.interpretar(texto)).toEqual([{ tipo: "widgets", ...comando }]);
  });

  it.each([
    ["modo oscuro", [{ tipo: "modo", tema: "oscuro" }]],
    ["modo claro", [{ tipo: "modo", tema: "claro" }]],
    ["cambia a light", [{ tipo: "modo", tema: "claro" }]],
    ["pon el modo del sistema", [{ tipo: "modo", tema: "sistema" }]],
    ["usa tema oscuro", [{ tipo: "modo", tema: "oscuro" }]],
    ["azul pastel", [{ tipo: "color", paleta: "libre", matiz: 222, tono: "pastel" }]],
    ["rojo intenso", [{ tipo: "color", paleta: "libre", matiz: 355, tono: "intenso" }]],
    ["color violeta", [{ tipo: "color", paleta: "violeta" }]],
    ["pon el rojo", [{ tipo: "color", paleta: "rojo" }]],
    ["cambia el color a gris", [{ tipo: "color", paleta: "grafito" }]],
    ["usa celeste", [{ tipo: "color", paleta: "libre", matiz: 200, tono: "normal" }]],
    ["tono más suave", [{ tipo: "color", tono: "pastel" }]],
    ["modo oscuro y color azul", [{ tipo: "modo", tema: "oscuro" }, { tipo: "color", paleta: "azul" }]],
  ])("apariencia: «%s»", (texto, comandos) => {
    expect(interprete.interpretar(texto)).toEqual(comandos);
  });

  // Respuestas posibles a una pregunta de Lara: deben llegar al agente.
  it.each([
    "claro",
    "rojo",
    "oscuro",
    "light",
    "sistema",
    "celeste",
    "claro que sí",
    "sí, claro",
    "el rojo",
    "la azul",
    "azul claro",
    "oscuro por favor",
    "un color celeste",
    "normal",
    "suave",
    "¿qué tarjeta es la azul?",
    "claro que sí, hazlo",
    "el recibo de luz es del día 5",
    "Muéstrame el resumen financiero del mes",
    "¿Cuánto llevo en gastos este mes?",
    "muestra el total de gastos",
    "¿Cuáles son mis próximos pagos de tarjeta?",
    "total",
    "pon algo arriba",
    "mueve el total",
    "quita el total y pon trading MX",
    "compra USA",
  ])("deja pasar al agente «%s»", (texto) => {
    expect(interprete.interpretar(texto)).toBeNull();
  });
});
