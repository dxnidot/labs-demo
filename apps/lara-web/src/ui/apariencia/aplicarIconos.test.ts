// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { aplicarColor } from "./aplicarColor";

afterEach(() => {
  document.head.innerHTML = "";
  document.documentElement.removeAttribute("style");
  delete document.documentElement.dataset.tono;
});

describe("icono y color del navegador", () => {
  it("siguen al color elegido", () => {
    document.head.innerHTML = `
      <meta name="theme-color" content="#000000" data-tema="claro">
      <meta name="theme-color" content="#000000" data-tema="oscuro">
      <link rel="icon" href="/favicon.svg">`;

    aplicarColor({ paleta: "magenta", matiz: 0, tono: "normal" });

    const raiz = document.documentElement.style;
    for (const tema of ["claro", "oscuro"]) {
      const meta = document.querySelector(`meta[data-tema="${tema}"]`);
      expect(meta?.getAttribute("content")).toBe(raiz.getPropertyValue(`--color-fondo-${tema}`));
    }
    const icono = decodeURIComponent(document.querySelector("link")!.getAttribute("href")!);
    expect(icono).toContain(`:root{color:${raiz.getPropertyValue("--color-acento-texto-claro")}}`);
  });
});
