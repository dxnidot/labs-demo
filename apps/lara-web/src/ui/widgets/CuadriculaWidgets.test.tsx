// @vitest-environment jsdom
import { useState } from "react";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { catalogoFinanzas, type IdWidget } from "../../domain/Widgets";
import { CuadriculaWidgets } from "./CuadriculaWidgets";

const contenido = Object.fromEntries(catalogoFinanzas.map((id) => [id, <p key={id}>{id}</p>])) as Record<
  IdWidget,
  React.ReactNode
>;

function Montaje() {
  const [orden, setOrden] = useState<IdWidget[]>(["cifras", "grafica", "movimientos"]);
  return (
    <CuadriculaWidgets
      catalogo={catalogoFinanzas}
      contenido={contenido}
      etiqueta="Widgets de Finanzas"
      onCambiarOrden={setOrden}
      orden={orden}
    />
  );
}

const visibles = () =>
  within(screen.getByRole("list", { name: "Widgets de Finanzas" }))
    .getAllByRole("listitem")
    .map((item) => item.dataset.widget);
const asa = (nombre: string) => screen.getByRole("button", { name: new RegExp(`^Mover ${nombre}`) });

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(document, "elementFromPoint");
});

/** Arrastra desde un control hasta soltar sobre el elemento indicado. */
function arrastrar(control: HTMLElement, sobre: Element) {
  document.elementFromPoint = () => sobre;
  fireEvent.pointerDown(control, { button: 0, clientX: 0, clientY: 0 });
  fireEvent.pointerMove(control, { clientX: 100, clientY: 100 });
  fireEvent.pointerUp(control, { clientX: 100, clientY: 100 });
}

describe("CuadriculaWidgets", () => {
  it("las flechas del asa reordenan y conservan el foco", () => {
    render(<Montaje />);
    asa("Ingresos vs gastos").focus();

    fireEvent.keyDown(asa("Ingresos vs gastos"), { key: "ArrowUp" });

    expect(visibles()).toEqual(["grafica", "cifras", "movimientos"]);
    expect(document.activeElement).toBe(asa("Ingresos vs gastos"));
  });

  it("Suprimir quita y el catálogo vuelve a agregar", () => {
    render(<Montaje />);

    fireEvent.keyDown(asa("Resumen del mes"), { key: "Delete" });
    expect(visibles()).toEqual(["grafica", "movimientos"]);

    fireEvent.click(screen.getByRole("button", { name: "Agregar Resumen del mes" }));
    expect(visibles()).toEqual(["grafica", "movimientos", "cifras"]);
  });

  it("arrastrar reordena, agrega desde el catálogo y quita al soltar en él", () => {
    render(<Montaje />);
    const widget = (id: string) => document.querySelector(`[data-widget="${id}"]`) as Element;

    arrastrar(asa("Últimos movimientos"), widget("cifras"));
    expect(visibles()).toEqual(["movimientos", "cifras", "grafica"]);

    arrastrar(screen.getByRole("button", { name: "Agregar Total" }), widget("cifras"));
    expect(visibles()).toEqual(["movimientos", "total", "cifras", "grafica"]);

    arrastrar(asa("Total"), screen.getByRole("region", { name: "Catálogo de widgets" }));
    expect(visibles()).toEqual(["movimientos", "cifras", "grafica"]);
  });
});
