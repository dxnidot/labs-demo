/** Cifras de Inicio que kc-finanzas todavía no calcula, en pesos. */
export interface Indicadores {
  patrimonio: { disponible: number; variacionPct: number; historial: number[] };
  presupuesto: { gastado: number; limite: number };
  /** Saldo por id de tarjeta. */
  saldos: Record<string, number>;
}
