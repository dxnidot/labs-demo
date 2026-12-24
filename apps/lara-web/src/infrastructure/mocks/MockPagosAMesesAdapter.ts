// MOCK: compras a meses ficticias sobre las tarjetas de ejemplo.
import type { PagosAMesesPort } from "../../application/ports/PagosAMesesPort";
import type { PagoAMeses } from "../../domain/PagoAMeses";

/**
 * Cumple PagosAMesesPort con una compra sin intereses y otra con interés.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class MockPagosAMesesAdapter implements PagosAMesesPort {
  listar(): Promise<PagoAMeses[]> {
    return Promise.resolve([
      { id: "meses-mock-1", concepto: "Laptop de ejemplo", tarjetaId: "tarjeta-mock-a", conInteres: false, numero: 3, plazo: 12, mensualidad: 1250, dia: 5 },
      { id: "meses-mock-2", concepto: "Refrigerador de ejemplo", tarjetaId: "tarjeta-mock-b", conInteres: true, numero: 2, plazo: 6, mensualidad: 890, dia: 9 },
    ]);
  }
}
