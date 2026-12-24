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
    expect(interprete.interpretar(texto)).toEqual(comando);
  });

  it.each([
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
