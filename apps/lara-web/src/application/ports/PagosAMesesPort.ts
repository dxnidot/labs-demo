import type { PagoAMeses } from "../../domain/PagoAMeses";

/**
 * Compras a meses vigentes; null mientras el backend no las registre.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export interface PagosAMesesPort {
  listar(): Promise<PagoAMeses[] | null>;
}
