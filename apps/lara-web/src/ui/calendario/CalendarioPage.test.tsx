// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MockFinanzasAdapter } from "../../infrastructure/mocks/MockFinanzasAdapter";
import { MockPagosAMesesAdapter } from "../../infrastructure/mocks/MockPagosAMesesAdapter";
import { MockPreferenciasUiAdapter } from "../../infrastructure/mocks/MockPreferenciasUiAdapter";
import { PreferenciasUiProvider } from "../usePreferenciasUi";
import { CalendarioPage } from "./CalendarioPage";
import { entradasAMeses, proximas } from "./eventos";
import { insigniasDe } from "./insignias";

const adaptadores = vi.hoisted(() => ({}) as Record<string, unknown>);
vi.mock("../../infrastructure/composition", () => ({ adaptadores, usarMocks: true }));

const hoy = () => new Date(2026, 11, 3);

function montar(pagosAMeses: unknown = new MockPagosAMesesAdapter()) {
  vi.useFakeTimers({ toFake: ["Date"], now: hoy() });
  Object.assign(adaptadores, {
    finanzas: new MockFinanzasAdapter(hoy),
    pagosAMeses,
    preferenciasUi: new MockPreferenciasUiAdapter(),
  });
  render(
    <PreferenciasUiProvider>
      <CalendarioPage />
    </PreferenciasUiProvider>,
  );
}

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("CalendarioPage", () => {
  it("marca el día de hoy y las compras a meses con su símbolo e insignia", async () => {
    montar();

    const tabla = await screen.findByRole("table", { name: "Cortes y pagos de Diciembre 2026" });
    expect(tabla.querySelector('[aria-current="date"]')?.textContent).toContain("3 de diciembre");
    const laptop = within(tabla).getByTitle("Laptop de ejemplo");
    expect(laptop.textContent).toContain("◆");
    expect(within(laptop).getByTitle("Tarjeta A")).toBeTruthy();
    expect(within(tabla).getByTitle("Refrigerador de ejemplo").textContent).toContain("▲");
  });

  it("muestra el avance de cada compra y ofrece las tarjetas reordenables", async () => {
    montar();

    expect(await screen.findByText(/faltan 9 · total restante \$11,250\.00/)).toBeTruthy();
    expect(screen.getByText(/faltan 4 · incluye intereses/)).toBeTruthy();
    const widgets = screen.getByRole("list", { name: "Widgets del Calendario" });
    expect(within(widgets).getAllByRole("button", { name: /^Mover / })).toHaveLength(3);
  });

  it("sin backend de compras a meses lo dice, sin marcas inventadas", async () => {
    montar({ listar: () => Promise.resolve(null) });

    expect(await screen.findByText("Las compras a meses aún no están disponibles.")).toBeTruthy();
    expect(screen.queryByTitle("Laptop de ejemplo")).toBeNull();
  });

  it("el botón de Google Calendar solo cambia su estado y avisa de que es diseño", async () => {
    montar();

    const boton = await screen.findByRole("button", { name: /Google Calendar/ });
    expect(boton.textContent).toContain("solo diseño");
    fireEvent.click(boton);
    expect(boton.getAttribute("aria-pressed")).toBe("true");
  });
});

describe("entradas del calendario", () => {
  const tarjetas = [
    { id: "a", alias: "Uno", ultimos4: "0000", diaCorte: 1, diaPago: 2, permiteLiquidarMsiAnticipado: false, activa: true },
    { id: "b", alias: "Dos", ultimos4: "0001", diaCorte: 1, diaPago: 2, permiteLiquidarMsiAnticipado: false, activa: true },
  ];

  it("las insignias alternan círculo lleno y anillo", () => {
    expect([...insigniasDe(tarjetas).values()].map((i) => [i.letra, i.llena])).toEqual([["A", true], ["B", false]]);
  });

  it("ajusta el día al final del mes y filtra lo que ya pasó", () => {
    const [entrada] = entradasAMeses(
      "2027-02",
      [{ id: "1", concepto: "Ejemplo", tarjetaId: "b", conInteres: true, numero: 1, plazo: 3, mensualidad: 10, dia: 31 }],
      tarjetas,
    );

    expect(entrada).toEqual({ fecha: "2027-02-28", tipo: "con-interes", tarjeta: "Dos", texto: "Ejemplo" });
    expect(proximas([entrada], "2027-03-01", 30)).toEqual([]);
  });
});
