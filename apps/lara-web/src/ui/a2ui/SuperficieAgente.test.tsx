// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { superficieEjemplo } from "../../infrastructure/mocks/superficieEjemplo";
import { SuperficieAgente } from "./SuperficieAgente";

afterEach(() => {
  cleanup();
});

describe("SuperficieAgente", () => {
  it("pinta la superficie de ejemplo del modo mock", () => {
    render(<SuperficieAgente mensajes={superficieEjemplo("s")} />);

    expect(screen.getByRole("table", { name: "Detalle de ejemplo (MXN)" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Ver próximos pagos" })).toBeTruthy();
  });

  it("avisa cuando el bloque no es válido", () => {
    render(<SuperficieAgente mensajes={[{ version: "1.0", nada: {} }]} />);

    expect(screen.getByText("No se pudo mostrar este contenido del agente.")).toBeTruthy();
  });
});
