import type { Documento } from "../../domain/Documento";

/**
 * Documentos de la persona; null mientras no exista el servicio de documentos.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export interface DocumentosPort {
  listar(): Promise<Documento[] | null>;
}
