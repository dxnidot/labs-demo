import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import type { ActualizacionStreaming } from "../../application/ports/AgentePort";
import { leerA2ui } from "./a2ui";
import { mapearEventosSesion } from "./sesiones";
import { procesarStreamSse } from "./sse";

const version = "1.0";

function respuestaDeHerramienta(a2ui: unknown) {
  return { role: "user", parts: [{ functionResponse: { name: "x", response: { a2ui } } }] };
}

async function actualizaciones(sse: string): Promise<ActualizacionStreaming[]> {
  async function* trozos() {
    yield sse;
  }
  const lista: ActualizacionStreaming[] = [];
  for await (const actualizacion of procesarStreamSse(trozos())) {
    lista.push(actualizacion);
  }
  return lista;
}

describe("transporte A2UI", () => {
  it("el stream de ADK emite herramienta, superficie y texto en orden", async () => {
    const captura = readFileSync(`${import.meta.dirname}/__fixtures__/a2ui-v1-adk-2.10.sse`, "utf8");

    const lista = await actualizaciones(captura);

    expect(lista.map((a) => a.tipo)).toEqual(["herramienta", "superficie", "texto"]);
  });

  it("el historial conserva la superficie y no la toma como mensaje del usuario", () => {
    const mensajes = mapearEventosSesion([
      { author: "user", content: { role: "user", parts: [{ text: "resumen" }] } },
      { author: "lara", content: respuestaDeHerramienta([{ version, createSurface: {} }]) },
      { author: "lara", content: { role: "model", parts: [{ text: "Listo." }] } },
    ]);

    expect(mensajes.map((m) => m.rol)).toEqual(["usuario", "superficie", "agente"]);
  });

  it("ignora otras versiones, formas inválidas y JSON escrito por el modelo como texto", () => {
    expect(leerA2ui(respuestaDeHerramienta([{ version: "0.9" }, "x", null]))).toEqual([]);
    expect(leerA2ui(respuestaDeHerramienta("no es lista"))).toEqual([]);
    expect(leerA2ui({ parts: [{ text: '{"a2ui":[{"version":"1.0"}]}' }] })).toEqual([]);
  });
});
