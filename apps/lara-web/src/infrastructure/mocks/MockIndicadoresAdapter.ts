// MOCK: patrimonio, presupuesto y saldos ficticios.
import type { IndicadoresPort } from "../../application/ports/IndicadoresPort";
import type { Indicadores } from "../../domain/Indicadores";

/**
 * Cumple IndicadoresPort con cifras fijas de ejemplo.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class MockIndicadoresAdapter implements IndicadoresPort {
  obtener(): Promise<Indicadores> {
    return Promise.resolve({
      patrimonio: { disponible: 52380, variacionPct: 6.2, historial: [41, 44, 42, 47, 46, 51, 52] },
      presupuesto: { gastado: 17950, limite: 25000 },
      saldos: { "tarjeta-mock-a": 8450, "tarjeta-mock-b": 3720, "tarjeta-mock-c": 1630, "tarjeta-mock-e": 345.9 },
    });
  }
}
