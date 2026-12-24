import type { PagosAMesesPort } from "../../application/ports/PagosAMesesPort";

/**
 * kc-finanzas aún no registra compras a meses: responde que no están disponibles.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class SinPagosAMesesAdapter implements PagosAMesesPort {
  listar(): Promise<null> {
    return Promise.resolve(null);
  }
}
