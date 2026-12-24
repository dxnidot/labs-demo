// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { MessageProcessor } from "@a2ui/web_core";
import { basicCatalog } from "@a2ui/web_core/catalogs/basic/v1";
import { describe, expect, it } from "vitest";

// Captura real de /run_sse con google-adk 2.10.0: modelo guionizado y datos ficticios.
const captura = readFileSync(`${import.meta.dirname}/__fixtures__/a2ui-v1-adk-2.10.sse`, "utf8");

interface EventoCapturado {
  content: { parts: { functionResponse?: { response: { a2ui?: unknown[] } } }[] };
}

function mensajesA2ui(sse: string): unknown[] {
  return sse
    .split("\n")
    .filter((linea) => linea.startsWith("data: "))
    .map((linea) => JSON.parse(linea.slice(6)) as EventoCapturado)
    .flatMap((evento) => evento.content.parts)
    .flatMap((parte) => parte.functionResponse?.response.a2ui ?? []);
}

describe("contrato A2UI v1.0 sobre ADK 2.10", () => {
  it("web_core construye la superficie con los mensajes que entrega ADK", () => {
    const procesador = new MessageProcessor([basicCatalog]);

    expect(procesador.processMessagesWithErrors(mensajesA2ui(captura))).toEqual([]);

    const superficie = procesador.model.getSurface("resumen-1");
    expect(superficie?.componentsModel.get("root")?.type).toBe("Card");
    expect(superficie?.componentsModel.get("boton")?.type).toBe("Button");
    expect(superficie?.dataModel.get("/titulo")).toBe("Resumen ficticio");
  });

  it("rechaza un mensaje de otra versión del protocolo", () => {
    const procesador = new MessageProcessor([basicCatalog]);

    const errores = procesador.processMessagesWithErrors([
      { version: "9.9", createSurface: { surfaceId: "x", catalogId: basicCatalog.id } },
    ]);

    expect(errores.length).toBeGreaterThan(0);
  });
});
