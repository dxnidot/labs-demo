// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { crearSuperficies } from "./superficies";

const version = "1.0";

describe("crearSuperficies", () => {
  it("solo devuelve superficies cuando todo el bloque es válido", () => {
    const crear = { version, createSurface: { surfaceId: "s", catalogId: "lara:catalogo/v1" } };
    const componentes = (component: string) => ({
      version,
      updateComponents: { surfaceId: "s", components: [{ id: "root", component, text: "hola" }] },
    });

    expect(crearSuperficies([crear, componentes("Text")])).toHaveLength(1);
    expect(crearSuperficies([crear, componentes("Iframe")])).toBeNull();
    expect(crearSuperficies([])).toBeNull();
  });
});
