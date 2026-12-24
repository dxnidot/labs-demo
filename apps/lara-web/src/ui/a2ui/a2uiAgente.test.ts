// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import agente from "./__fixtures__/a2ui-agente.json";
import { crearSuperficies } from "./superficies";

// El JSON es lo que arman las herramientas de agents/ (lo comprueba test_a2ui.py).
describe("superficies que emite el agente", () => {
  it.each(["resumen", "calendario"] as const)("%s cumple el catálogo de Lara", (nombre) => {
    expect(crearSuperficies(agente[nombre])).toHaveLength(1);
  });
});
