import type { ResumenInversiones } from "../../domain/Inversiones";

/**
 * Valor de las cuentas de inversión; null mientras no haya portafolio cargado.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export interface InversionesPort {
  obtenerResumen(): Promise<ResumenInversiones | null>;
}
