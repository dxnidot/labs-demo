// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { LoginPage } from "./LoginPage";

vi.mock("../infrastructure/composition", () => ({ usarMocks: false }));

afterEach(() => {
  cleanup();
  delete document.documentElement.dataset.theme;
});

function montar(estado: Partial<Parameters<typeof LoginPage>[0]> = {}) {
  const onLogin = vi.fn();
  render(<LoginPage comprobando={false} error={null} onLogin={onLogin} redirigiendo={false} {...estado} />);
  return onLogin;
}

describe("LoginPage", () => {
  it("en el estado normal ofrece un solo camino de entrada y ningún campo", () => {
    const onLogin = montar();

    fireEvent.click(screen.getByRole("button", { name: "Continuar con Keycloak" }));

    expect(onLogin).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(document.querySelector("input")).toBeNull();
  });

  it("mientras redirige bloquea el botón y lo anuncia como ocupado", () => {
    montar({ redirigiendo: true });

    const boton = screen.getByRole<HTMLButtonElement>("button", { name: "Redirigiendo a Keycloak…" });
    expect(boton.disabled).toBe(true);
    expect(boton.getAttribute("aria-busy")).toBe("true");
  });

  it("con error muestra la alerta y el botón pasa a Reintentar", () => {
    montar({ error: "Detalle de ejemplo." });

    expect(screen.getByRole("alert").textContent).toContain("Detalle de ejemplo.");
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });

  it("permite elegir el modo antes de entrar", () => {
    montar();

    fireEvent.click(screen.getByRole("button", { name: "Oscuro" }));

    expect(screen.getByRole("button", { name: "Oscuro" }).getAttribute("aria-pressed")).toBe("true");
    expect(document.documentElement.dataset.theme).toBe("oscuro");
  });
});
