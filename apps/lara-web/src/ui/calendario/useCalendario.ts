import { useCallback, useEffect, useState } from "react";
import type { EventoCalendario } from "../../domain/EventoCalendario";
import type { PagoAMeses } from "../../domain/PagoAMeses";
import type { Tarjeta } from "../../domain/Tarjeta";
import { adaptadores } from "../../infrastructure/composition";
import { diasDelPeriodo } from "../finanzasFormato";

export const diasProximos = 30;

export interface DatosCalendario {
  delMes: EventoCalendario[];
  siguientes: EventoCalendario[];
  tarjetas: Tarjeta[];
  /** null si el backend aún no registra compras a meses. */
  pagos: PagoAMeses[] | null;
}

/**
 * Carga lo que muestra la pantalla Calendario para un mes.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useCalendario(periodo: string, hoy: string) {
  const [datos, setDatos] = useState<DatosCalendario | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    let activo = true;
    setError(null);
    const { finanzas, pagosAMeses } = adaptadores;
    Promise.all([
      finanzas.consultarCalendario(`${periodo}-01`, diasDelPeriodo(periodo)),
      finanzas.consultarCalendario(hoy, diasProximos),
      finanzas.listarTarjetas(),
      pagosAMeses.listar(),
    ])
      .then(([delMes, siguientes, tarjetas, pagos]) => {
        if (activo) {
          setDatos({ delMes: delMes.filter((e) => e.fecha.startsWith(periodo)), siguientes, tarjetas, pagos });
        }
      })
      .catch((reason: unknown) => {
        if (activo) {
          setError(reason instanceof Error ? reason.message : "No se pudo cargar el calendario.");
        }
      });
    return () => {
      activo = false;
    };
  }, [periodo, hoy, intento]);

  return { datos, error, reintentar: useCallback(() => setIntento((actual) => actual + 1), []) };
}
