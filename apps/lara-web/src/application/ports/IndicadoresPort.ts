import type { Indicadores } from "../../domain/Indicadores";

/**
 * Patrimonio, presupuesto y saldos; null mientras el backend no los calcule.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export interface IndicadoresPort {
  obtener(): Promise<Indicadores | null>;
}
