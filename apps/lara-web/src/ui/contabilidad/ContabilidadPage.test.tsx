// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ContabilidadPage } from "./ContabilidadPage";

afterEach(cleanup);

describe("ContabilidadPage", () => {
  it("muestra las seis propuestas como boceto y «Me interesa» solo marca la tarjeta", () => {
    localStorage.clear();
    render(<ContabilidadPage />);

    const lista = screen.getByRole("list", { name: "Propuestas de contabilidad" });
    expect(within(lista).getAllByRole("heading", { level: 2 })).toHaveLength(6);
    expect(screen.getByText(/Nada de esto está construido/)).toBeTruthy();

    const boton = screen.getByRole("button", { name: "Me interesa: Reportes contables" });
    fireEvent.click(boton);
    expect(boton.getAttribute("aria-pressed")).toBe("true");
    fireEvent.click(boton);
    expect(boton.getAttribute("aria-pressed")).toBe("false");
    expect(localStorage.length).toBe(0);
  });
});
