import type { ActionListener } from "@a2ui/web_core";
import { crearProcesadorA2ui } from "./procesador";

/**
 * Valida un bloque de mensajes A2UI y devuelve sus superficies listas para pintar; null si el
 * bloque no cumple el protocolo o el catálogo (no se pinta nada a medias).
 */
export function crearSuperficies(mensajes: unknown[], alActuar?: ActionListener) {
  const procesador = crearProcesadorA2ui(alActuar);
  const errores = procesador.processMessagesWithErrors(mensajes);
  const superficies = Array.from(procesador.model.surfacesMap.values());
  return errores.length === 0 && superficies.length > 0 ? superficies : null;
}
