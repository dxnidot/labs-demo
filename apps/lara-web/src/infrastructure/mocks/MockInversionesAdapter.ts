// MOCK: inversiones y tipo de cambio ficticios; el tipo de cambio real aún no tiene origen definido.
import type { InversionesPort } from "../../application/ports/InversionesPort";
import type { ResumenInversiones } from "../../domain/Inversiones";

/**
 * Cumple InversionesPort con cifras fijas de ejemplo.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class MockInversionesAdapter implements InversionesPort {
  obtenerResumen(): Promise<ResumenInversiones> {
    // MOCK: tipo de cambio fijo de ejemplo, no es una cotización.
    return Promise.resolve({ mxn: 42300, usd: 1850, tipoCambio: 17.5, tipoCambioDeEjemplo: true });
  }
}
