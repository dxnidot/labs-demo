import type { ActionPayload } from "@a2ui/web_core";

/** La frase que autoriza una escritura solo la puede teclear la persona (ver agents/finanzas.py). */
const esConfirmacion = /\bconfirmo\b/i;

/** Texto que un botón A2UI pide enviar al chat; null si la acción no se admite. */
export function mensajeDeAccion({ name, context }: Pick<ActionPayload, "name" | "context">): string | null {
  const texto = typeof context.texto === "string" ? context.texto.trim() : "";
  return name === "enviar_mensaje" && texto && !esConfirmacion.test(texto.normalize("NFKC")) ? texto : null;
}
