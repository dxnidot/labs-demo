import type { EventoCalendario } from "../../domain/EventoCalendario";
import type { PagoAMeses } from "../../domain/PagoAMeses";
import type { Tarjeta } from "../../domain/Tarjeta";
import { diasDelPeriodo, diasEntre } from "../finanzasFormato";

export type TipoEntrada = "corte" | "pago" | "sin-interes" | "con-interes";

export interface Entrada {
  fecha: string;
  tipo: TipoEntrada;
  /** Alias de la tarjeta, para su insignia. */
  tarjeta: string;
  texto: string;
}

export const simbolos: Record<TipoEntrada, string> = {
  corte: "",
  pago: "",
  "sin-interes": "◆ ",
  "con-interes": "▲ ",
};

export const nombresTipo: Record<TipoEntrada, string> = {
  corte: "Corte",
  pago: "Pago",
  "sin-interes": "Meses sin intereses",
  "con-interes": "A meses con interés",
};

export const clasesTipo: Record<TipoEntrada, string> = {
  corte: "border border-transparent bg-accent/20 text-text",
  pago: "border border-transparent bg-accent text-accent-ink",
  "sin-interes": "border border-dashed border-accent-2 bg-accent-2/20 text-text",
  "con-interes": "border border-dotted border-chart-3 bg-chart-3/20 text-text",
};

export function entradaDeEvento(evento: EventoCalendario): Entrada {
  const tipo = evento.tipo === "PAGO" ? "pago" : "corte";
  return { fecha: evento.fecha, tipo, tarjeta: evento.alias, texto: `${nombresTipo[tipo]} ${evento.alias}` };
}

/** La mensualidad de cada compra a meses en el periodo AAAA-MM. */
export function entradasAMeses(periodo: string, pagos: PagoAMeses[], tarjetas: Tarjeta[]): Entrada[] {
  return pagos.map((pago) => {
    const dia = Math.min(pago.dia, diasDelPeriodo(periodo));
    return {
      fecha: `${periodo}-${String(dia).padStart(2, "0")}`,
      tipo: pago.conInteres ? "con-interes" : "sin-interes",
      tarjeta: tarjetas.find((tarjeta) => tarjeta.id === pago.tarjetaId)?.alias ?? "",
      texto: pago.concepto,
    };
  });
}

/** Entradas desde hoy, ordenadas por fecha. */
export function proximas(entradas: Entrada[], hoy: string, dias: number): Entrada[] {
  return entradas
    .filter((entrada) => {
      const faltan = diasEntre(hoy, entrada.fecha);
      return faltan >= 0 && faltan <= dias;
    })
    .sort((a, b) => a.fecha.localeCompare(b.fecha));
}
