import type { InversionesPort } from "../../application/ports/InversionesPort";

/**
 * Sin backend de inversiones todavía: responde que no hay portafolio, sin inventar cifras.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class SinInversionesAdapter implements InversionesPort {
  obtenerResumen(): Promise<null> {
    return Promise.resolve(null);
  }
}
