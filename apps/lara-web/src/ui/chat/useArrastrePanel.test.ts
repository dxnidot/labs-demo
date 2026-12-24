import { describe, expect, it } from "vitest";
import { zonaEn } from "./useArrastrePanel";

describe("zonas de soltar del chat", () => {
  it.each([
    [900, 300, "derecha"],
    [300, 800, "abajo"],
    [950, 800, "derecha"],
    [200, 200, null],
  ])("en (%i, %i) de una ventana de 1000x1000 es %s", (x, y, zona) => {
    expect(zonaEn(x, y, 1000, 1000)).toBe(zona);
  });
});
