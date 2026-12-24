import type { DocumentosPort } from "../../application/ports/DocumentosPort";

/**
 * Aún no hay servicio de documentos: responde que no están disponibles.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class SinDocumentosAdapter implements DocumentosPort {
  listar(): Promise<null> {
    return Promise.resolve(null);
  }
}
