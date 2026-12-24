// @vitest-environment jsdom
import { MemoryRouter } from "react-router";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MockFinanzasAdapter } from "../../infrastructure/mocks/MockFinanzasAdapter";
import { MockIndicadoresAdapter } from "../../infrastructure/mocks/MockIndicadoresAdapter";
import { MockPreferenciasUiAdapter } from "../../infrastructure/mocks/MockPreferenciasUiAdapter";
import { PreferenciasUiProvider } from "../usePreferenciasUi";
import { InicioPage } from "./InicioPage";

const adaptadores = vi.hoisted(() => ({}) as Record<string, unknown>);
vi.mock("../../infrastructure/composition", () => ({ adaptadores, usarMocks: true }));

function montar({ indicadores = new MockIndicadoresAdapter() as unknown, puedeVerFinanzas = true } = {}) {
  Object.assign(adaptadores, {
    finanzas: new MockFinanzasAdapter(),
    indicadores,
    preferenciasUi: new MockPreferenciasUiAdapter(),
  });
  render(
    <MemoryRouter>
      <PreferenciasUiProvider>
        <InicioPage nombre="Ana" puedeVerFinanzas={puedeVerFinanzas} />
      </PreferenciasUiProvider>
    </MemoryRouter>,
  );
}

const tarjetas = () =>
  within(screen.getByRole("list", { name: "Tarjetas de Inicio" }))
    .getAllByRole("listitem")
    .filter((item) => item.dataset.widget)
    .map((item) => item.getAttribute("aria-label"));

afterEach(cleanup);

describe("InicioPage", () => {
  it("saluda y muestra las seis tarjetas, reordenables con el teclado", async () => {
    montar();

    await screen.findByText("Patrimonio disponible");
    expect(screen.getByRole("heading", { level: 1, name: "Hola, Ana" })).toBeTruthy();
    expect(tarjetas()).toHaveLength(6);

    fireEvent.keyDown(screen.getByRole("button", { name: /^Mover Presupuesto mensual/ }), { key: "ArrowUp" });
    expect(tarjetas()[0]).toBe("Presupuesto mensual");
  });

  it("sin backend de indicadores no inventa cifras", async () => {
    montar({ indicadores: { obtener: () => Promise.resolve(null) } });

    expect(await screen.findByText("El patrimonio aún no está disponible.")).toBeTruthy();
    expect(screen.getByText("El presupuesto aún no está disponible.")).toBeTruthy();
    expect(screen.getAllByText("Saldo no disponible").length).toBeGreaterThan(0);
  });

  it("sin permiso de finanzas no consulta ni muestra tarjetas", () => {
    montar({ puedeVerFinanzas: false });

    expect(screen.getByText(/no tiene tarjetas de finanzas/)).toBeTruthy();
    expect(screen.queryByRole("list", { name: "Tarjetas de Inicio" })).toBeNull();
  });
});
