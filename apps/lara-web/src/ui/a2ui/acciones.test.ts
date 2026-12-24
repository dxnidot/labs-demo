import { describe, expect, it } from "vitest";
import { mensajeDeAccion } from "./acciones";

const enviar = (texto: unknown) => mensajeDeAccion({ name: "enviar_mensaje", context: { texto } });

describe("mensajeDeAccion", () => {
  it("devuelve el texto de enviar_mensaje", () => {
    expect(enviar("  ¿Mis pagos? ")).toBe("¿Mis pagos?");
  });

  it("no deja que un botón confirme una escritura", () => {
    expect(enviar("Confirmo")).toBeNull();
    expect(enviar("sí, CONFIRMO el registro.")).toBeNull();
  });

  it("ignora otras acciones y textos inválidos", () => {
    expect(mensajeDeAccion({ name: "borrar", context: { texto: "x" } })).toBeNull();
    expect(enviar("   ")).toBeNull();
    expect(enviar(7)).toBeNull();
  });
});
