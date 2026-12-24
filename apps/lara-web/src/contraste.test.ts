import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { paletasDisenadas } from "./domain/Paletas";

const css = readFileSync(new URL("./index.css", import.meta.url), "utf8");

/** Variables hexadecimales de index.css: las de Grafito y, encima, las de la paleta pedida. */
function paleta(color = "grafito"): Map<string, string> {
  const bloques = /:root\[data-color="(\w+)"\]\s*\{([^}]*)\}/g;
  const propio = [...css.matchAll(bloques)].find((bloque) => bloque[1] === color)?.[2] ?? "";
  const mapa = new Map<string, string>();
  for (const [, nombre, hex] of (css.replace(bloques, "") + propio).matchAll(/--color-([\w-]+):\s*(#[0-9a-fA-F]{6});/g)) {
    mapa.set(nombre, hex.toLowerCase());
  }
  return mapa;
}

type Tema = "claro" | "oscuro";

/** Resuelve un token semántico (light-dark o referencia simple) a hexadecimal en el tema dado. */
export function resolverToken(token: string, tema: Tema, colores = paleta()): string {
  const definicion = css.match(new RegExp(`--color-${token}:\\s*([^;]+);`))?.[1];
  if (!definicion) {
    throw new Error(`Token --color-${token} no definido`);
  }
  const ld = definicion.match(/light-dark\(\s*var\(--color-([\w-]+)\)\s*,\s*var\(--color-([\w-]+)\)\s*\)/);
  if (definicion.startsWith("#")) {
    return colores.get(token) ?? definicion;
  }
  const nombre = ld ? ld[tema === "claro" ? 1 : 2] : definicion.match(/var\(--color-([\w-]+)\)/)?.[1];
  if (!nombre) {
    throw new Error(`No se pudo resolver --color-${token}: ${definicion}`);
  }
  return colores.get(nombre) ?? resolverToken(nombre, tema, colores);
}

function luminancia(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const canal = parseInt(hex.slice(i, i + 2), 16) / 255;
    return canal <= 0.03928 ? canal / 12.92 : ((canal + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contraste(a: string, b: string): number {
  const [claro, oscuro] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (claro + 0.05) / (oscuro + 0.05);
}

const fondos = ["bg", "surface", "surface-active"];
/** Texto (WCAG 1.4.3): >= 4.5:1. */
const paresTexto: Array<[string, string]> = [
  // "accent" y "highlight" son rellenos; como texto se usa "accent-text".
  ...["text", "text-2", "muted", "faint", "accent-text", "ok", "warn", "danger"].flatMap(
    (texto) => fondos.map((fondo): [string, string] => [texto, fondo]),
  ),
  ["accent-ink", "accent"],
  ["accent-ink", "accent-hover"],
  ["highlight-ink", "highlight"],
  ["highlight-muted", "highlight"],
  ["paper-ink", "paper"],
  ["paper-muted", "paper"],
  ["code-ink", "code"],
];
/** Controles y estados (WCAG 1.4.11): >= 3:1. chart-5 queda fuera: va con etiqueta y valor en texto. */
const paresControl: Array<[string, string]> = [
  ["border-control", "surface"],
  ["border-control", "bg"],
  ["border-control", "surface-active"],
  ["control-off", "surface"],
  ["control-off", "surface-active"],
  ["accent", "surface"],
  ["accent", "bg"],
  ["accent-text", "surface"],
  ["accent-text", "bg"],
  ["ok", "surface"],
  ["warn", "surface"],
  ["danger", "surface"],
  ...["chart-1", "chart-2", "chart-3", "chart-4"].flatMap((serie) =>
    ["surface", "surface-active"].map((fondo): [string, string] => [serie, fondo]),
  ),
];
const temas: Tema[] = ["claro", "oscuro"];

/** Color que se ve al poner el vidrio (rgb con alfa) sobre un fondo opaco. */
function mezclarVidrio(fondo: string, tema: Tema): string {
  const vidrio = css.match(new RegExp(`--color-vidrio-${tema}:\\s*rgb\\(([\\d ]+)/\\s*([\\d.]+)\\)`));
  if (!vidrio) {
    throw new Error(`No se pudo leer el vidrio del tema ${tema}`);
  }
  const alfa = Number(vidrio[2]);
  const canales = vidrio[1].trim().split(" ").map((canal, i) => {
    const base = parseInt(fondo.slice(1 + i * 2, 3 + i * 2), 16);
    return Math.round(alfa * Number(canal) + (1 - alfa) * base).toString(16).padStart(2, "0");
  });
  return `#${canales.join("")}`;
}

describe.each(paletasDisenadas)("contraste de la paleta $nombre en ambos temas", ({ id }) => {
  const colores = paleta(id);
  const resolver = (token: string, tema: Tema) => resolverToken(token, tema, colores);

  it("tiene sus variables en index.css", () => {
    expect(id === "grafito" || css.includes(`:root[data-color="${id}"]`)).toBe(true);
  });

  it.each(temas.flatMap((tema) => paresTexto.map(([texto, fondo]) => ({ tema, texto, fondo }))))(
    "texto $texto sobre $fondo en tema $tema >= 4.5:1",
    ({ tema, texto, fondo }) => {
      expect(contraste(resolver(texto, tema), resolver(fondo, tema))).toBeGreaterThanOrEqual(4.5);
    },
  );

  it.each(temas.flatMap((tema) => paresControl.map(([primero, fondo]) => ({ tema, primero, fondo }))))(
    "control/estado $primero sobre $fondo en tema $tema >= 3:1",
    ({ tema, primero, fondo }) => {
      expect(contraste(resolver(primero, tema), resolver(fondo, tema))).toBeGreaterThanOrEqual(3);
    },
  );

  // El vidrio es translúcido y el fondo tiene dos brillos: se mide sobre la mezcla real.
  it.each(temas.flatMap((tema) => ["bg", "glow-1", "glow-2"].map((debajo) => ({ tema, debajo }))))(
    "texto y acento se leen sobre $debajo y sobre el vidrio encima, en tema $tema",
    ({ tema, debajo }) => {
      const fondo = resolver(debajo, tema);
      for (const capa of [fondo, mezclarVidrio(fondo, tema)]) {
        for (const texto of ["text", "text-2"]) {
          expect(contraste(resolver(texto, tema), capa), texto).toBeGreaterThanOrEqual(4.5);
        }
        expect(contraste(resolver("accent", tema), capa), "accent").toBeGreaterThanOrEqual(3);
      }
    },
  );
});

describe("tokens que no cambian de paleta a paleta", () => {
  it("fondo y acento son los de la paleta Grafito de la maqueta", () => {
    expect([resolverToken("bg", "claro"), resolverToken("accent", "claro")]).toEqual(["#ebf1f9", "#1f2937"]);
    expect([resolverToken("bg", "oscuro"), resolverToken("accent", "oscuro")]).toEqual(["#060c14", "#e5e7eb"]);
  });

  // El puente de shadcn redefine --color-muted como fondo: el texto apagado no puede apuntar ahí.
  it("el texto apagado de shadcn (--muted-foreground) usa un color de texto", () => {
    expect(css).toMatch(/--muted-foreground:\s*var\(--color-text-2\);/);
  });

  it("ok y danger se distinguen también por forma (no solo por color)", () => {
    const componente = readFileSync(new URL("./ui/components/PuntoEstado.tsx", import.meta.url), "utf8");
    expect(componente).toMatch(/ok: "rounded-full bg-ok"/);
    expect(componente).toMatch(/danger: "rounded-full border-2 border-danger"/);
  });
});

describe("theme-color de index.html", () => {
  it("cada tema usa el --color-bg de ese tema", () => {
    const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
    for (const tema of temas) {
      const meta = html.match(new RegExp(`<meta name="theme-color" content="(#[0-9a-f]{6})"[^>]*data-tema="${tema}"`));
      expect(meta?.[1], `meta theme-color ${tema}`).toBe(resolverToken("bg", tema));
    }
  });

  it("el favicon usa el accent de cada tema (no puede leer variables CSS)", () => {
    const svg = readFileSync(new URL("../public/favicon.svg", import.meta.url), "utf8").toLowerCase();
    expect(svg).toContain(`:root { color: ${resolverToken("accent", "claro")}; }`);
    expect(svg).toContain(`:root { color: ${resolverToken("accent", "oscuro")}; }`);
  });
});
