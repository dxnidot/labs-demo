// @vitest-environment jsdom
import { A2uiSurface } from "@a2ui/react";
import type { ActionPayload } from "@a2ui/web_core";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { idCatalogoLara } from "../../domain/A2ui";
import { crearProcesadorA2ui } from "./procesador";

afterEach(() => {
  cleanup();
});

function pintar(components: unknown[], value: Record<string, unknown> = {}) {
  const alPulsar = vi.fn<(accion: ActionPayload) => void>();
  const procesador = crearProcesadorA2ui(alPulsar);
  const errores = procesador.processMessagesWithErrors([
    { version: "1.0", createSurface: { surfaceId: "s1", catalogId: idCatalogoLara } },
    { version: "1.0", updateDataModel: { surfaceId: "s1", path: "/", value } },
    { version: "1.0", updateComponents: { surfaceId: "s1", components } },
  ]);
  const superficie = procesador.model.getSurface("s1");
  if (superficie) {
    render(<A2uiSurface surface={superficie} />);
  }
  return { errores, alPulsar };
}

describe("catálogo A2UI de Lara", () => {
  it("pinta Card con tabla, gráfica e indicador desde el modelo de datos", () => {
    const { errores } = pintar(
      [
        { id: "root", component: "Card", child: "col" },
        { id: "col", component: "Column", children: ["ind", "tabla", "graf"] },
        { id: "ind", component: "Indicator", label: "Saldo ficticio", value: "$10.00", status: "ok" },
        {
          id: "tabla",
          component: "Table",
          caption: "Gastos ficticios",
          columns: [
            { key: "categoria", label: "Categoría" },
            { key: "total", label: "Total" },
          ],
          rows: { "@path": "/filas" },
        },
        { id: "graf", component: "Chart", title: "Por categoría", data: { "@path": "/serie" } },
      ],
      {
        filas: [{ categoria: "Comida", total: 1500.5 }],
        serie: [{ label: "Transporte", value: 20 }],
      },
    );

    expect(errores).toEqual([]);
    expect(screen.getByText("Saldo ficticio")).toBeTruthy();
    expect(screen.getByRole("table", { name: "Gastos ficticios" })).toBeTruthy();
    expect(screen.getByRole("cell", { name: "1,500.5" })).toBeTruthy();
    expect(screen.getByText("Transporte")).toBeTruthy();
    expect(document.querySelector("rect")?.getAttribute("width")).toBe("100%");
  });

  it("Button avisa con el nombre y el contexto de la acción", () => {
    const { alPulsar } = pintar([
      {
        id: "root",
        component: "Button",
        label: "Ver detalle",
        action: { event: { name: "ver_detalle", context: { periodo: "2026-12" } } },
      },
    ]);

    fireEvent.click(screen.getByRole("button", { name: "Ver detalle" }));

    expect(alPulsar).toHaveBeenCalledWith(
      expect.objectContaining({ name: "ver_detalle", context: { periodo: "2026-12" } }),
    );
  });

  it("muestra el texto del agente sin interpretar HTML", () => {
    pintar([{ id: "root", component: "Text", text: "<img src=x onerror=alert(1)>" }]);

    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeTruthy();
    expect(document.querySelector("img")).toBeNull();
  });

  it("rechaza componentes fuera del catálogo y propiedades no declaradas", () => {
    expect(pintar([{ id: "root", component: "Video", url: "x" }]).errores.length).toBeGreaterThan(0);
    cleanup();
    expect(
      pintar([{ id: "root", component: "Text", text: "a", html: "<b/>" }]).errores.length,
    ).toBeGreaterThan(0);
  });

  it("con datos vacíos o mal formados muestra un estado vacío", () => {
    pintar([{ id: "root", component: "Chart", title: "Serie", data: { "@path": "/serie" } }], {
      serie: [{ label: "x", value: "no es número" }],
    });

    expect(screen.getByText("Serie: sin datos que graficar.")).toBeTruthy();
  });
});
