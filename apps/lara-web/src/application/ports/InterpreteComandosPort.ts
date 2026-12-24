import type { ComandoWidgets } from "../../domain/Widgets";

/**
 * Reconoce en un mensaje una orden sobre la pantalla; null si debe ir al agente.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export interface InterpreteComandosPort {
  interpretar(texto: string): ComandoWidgets | null;
}
