// @vitest-environment jsdom
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { TotalInversiones } from "./WidgetsInversiones";

afterEach(cleanup);

describe("widget Total", () => {
  it("muestra pesos, el equivalente en dólares y el tipo de cambio de ejemplo", () => {
    render(<TotalInversiones inversiones={{ mxn: 42300, usd: 1850, tipoCambio: 17.5, tipoCambioDeEjemplo: true }} />);

    expect(screen.getByText("$74,675.00")).toBeTruthy();
    expect(screen.getByText("Equivale a USD 4,267.14")).toBeTruthy();
    expect(screen.getByText("a 17.50 por dólar, de ejemplo")).toBeTruthy();
  });
});
