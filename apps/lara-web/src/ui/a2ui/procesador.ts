import { MessageProcessor, STRICT_VALIDATION, type ActionListener } from "@a2ui/web_core";
import { catalogoLara } from "./catalogo";

/**
 * Procesador A2UI de Lara: solo su catálogo y validación estricta (sin ella, web_core acepta tipos
 * de componente que el catálogo no define y los deja en blanco).
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function crearProcesadorA2ui(alActuar?: ActionListener) {
  return new MessageProcessor([catalogoLara], alActuar, { validationConfig: STRICT_VALIDATION });
}
