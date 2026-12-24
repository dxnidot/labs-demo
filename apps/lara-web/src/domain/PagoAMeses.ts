/** Compra diferida a mensualidades en una tarjeta. */
export interface PagoAMeses {
  id: string;
  concepto: string;
  tarjetaId: string;
  conInteres: boolean;
  /** Mensualidad en curso (1 = la primera). */
  numero: number;
  plazo: number;
  mensualidad: number;
  /** Día del mes en que se carga. */
  dia: number;
}

export function mensualidadesRestantes({ numero, plazo }: PagoAMeses): number {
  return Math.max(0, plazo - numero);
}
