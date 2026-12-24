export interface ResumenInversiones {
  /** Valor de la cuenta MX, en pesos. */
  mxn: number;
  /** Valor de la cuenta USA, en dólares. */
  usd: number;
  /** Pesos por dólar. */
  tipoCambio: number;
  tipoCambioDeEjemplo: boolean;
}

/** Total de ambas cuentas: en pesos y su equivalente en dólares. */
export function totalInversiones({ mxn, usd, tipoCambio }: ResumenInversiones) {
  const pesos = mxn + usd * tipoCambio;
  return { pesos, dolares: pesos / tipoCambio };
}
