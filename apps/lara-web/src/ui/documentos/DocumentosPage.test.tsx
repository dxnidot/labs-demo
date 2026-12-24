// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MockDocumentosAdapter } from "../../infrastructure/mocks/MockDocumentosAdapter";
import { DocumentosPage } from "./DocumentosPage";
import { VisorMarkdown } from "./VisorMarkdown";

const adaptadores = vi.hoisted(() => ({}) as Record<string, unknown>);
vi.mock("../../infrastructure/composition", () => ({ adaptadores, usarMocks: true }));

const escribir = vi.fn(() => Promise.resolve());

beforeEach(() => {
  adaptadores.documentos = new MockDocumentosAdapter();
  Object.defineProperty(navigator, "clipboard", { configurable: true, value: { writeText: escribir } });
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

async function abrirMarkdown(onPreguntar = vi.fn()) {
  render(<DocumentosPage onPreguntar={onPreguntar} />);
  fireEvent.click(await screen.findByRole("button", { name: /Notas de presupuesto/ }));
  return onPreguntar;
}

describe("DocumentosPage", () => {
  it("abre el primer documento como PDF con zoom entre 70 y 150 %", async () => {
    render(<DocumentosPage onPreguntar={vi.fn()} />);

    const visor = await screen.findByRole("region", { name: "Estado de cuenta · dic 2026" });
    expect(within(visor).getByRole("heading", { name: "Tarjeta A •••• 1234" })).toBeTruthy();
    const zoom = within(visor).getByRole("group", { name: "Zoom" });
    for (let i = 0; i < 8; i += 1) {
      fireEvent.click(within(zoom).getByRole("button", { name: "Acercar" }));
    }
    expect(zoom.textContent).toContain("150 %");
    expect(within(zoom).getByRole<HTMLButtonElement>("button", { name: "Acercar" }).disabled).toBe(true);
  });

  it("cambia entre vista previa, código y dividido, y copia el código", async () => {
    await abrirMarkdown();
    expect(screen.getByRole("region", { name: "Vista previa" })).toBeTruthy();
    expect(screen.queryByRole("region", { name: "Código Markdown" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Código" }));
    expect(screen.queryByRole("region", { name: "Vista previa" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: /^Dividido/ }));
    expect(screen.getByRole("region", { name: "Vista previa" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Código Markdown" }).textContent).toContain("## Metas");

    fireEvent.click(screen.getByRole("button", { name: "Copiar código" }));
    expect(await screen.findByText("¡Copiado!")).toBeTruthy();
    expect(escribir).toHaveBeenCalledWith(expect.stringContaining("# Presupuesto 2027"));
  });

  it("si el portapapeles falla lo dice", async () => {
    escribir.mockRejectedValueOnce(new Error("sin permiso"));
    await abrirMarkdown();

    fireEvent.click(screen.getByRole("button", { name: "Copiar código" }));

    expect(await screen.findByText("No se pudo copiar.")).toBeTruthy();
  });

  it("Preguntar a Lara entrega el nombre del documento", async () => {
    const onPreguntar = await abrirMarkdown();

    fireEvent.click(screen.getByRole("button", { name: "Preguntar a Lara" }));

    expect(onPreguntar).toHaveBeenCalledWith("Notas de presupuesto.md");
  });

  it("sin servicio de documentos lo dice", async () => {
    adaptadores.documentos = { listar: () => Promise.resolve(null) };
    render(<DocumentosPage onPreguntar={vi.fn()} />);

    expect(await screen.findByText("Los documentos aún no están disponibles.")).toBeTruthy();
  });

  it("el Markdown no ejecuta HTML, ni carga imágenes, ni admite enlaces javascript:", () => {
    const { container } = render(
      <VisorMarkdown
        contenido={'<img src=x onerror=alert(1)>\n\n<script>alert(1)</script>\n\n![foto](https://ejemplo.invalid/p.png)\n\n[x](javascript:alert(1))'}
        modo="vista"
      />,
    );

    expect(container.querySelector("img, script")).toBeNull();
    expect(container.textContent).toContain("foto");
    expect(container.querySelector("a")?.getAttribute("href")).toBe("");
  });
});
