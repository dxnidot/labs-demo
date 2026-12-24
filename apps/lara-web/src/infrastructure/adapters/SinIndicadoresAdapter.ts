import type { IndicadoresPort } from "../../application/ports/IndicadoresPort";

/**
 * kc-finanzas aún no calcula patrimonio, presupuesto ni saldos: responde que no están disponibles.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class SinIndicadoresAdapter implements IndicadoresPort {
  obtener(): Promise<null> {
    return Promise.resolve(null);
  }
}
