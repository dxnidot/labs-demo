import { useCallback, useEffect, useState } from "react";
import type { Alcance, ResumenHistorico } from "../domain/MovimientoFinanciero";
import { adaptadores } from "../infrastructure/composition";

export interface EstadoHistorico {
  /** undefined mientras carga; null si el servicio aún no calcula este periodo. */
  historico: ResumenHistorico | null | undefined;
  error: string | null;
  reintentar: () => void;
}

/**
 * Carga el resumen anual o de por vida; en el alcance mensual no consulta nada.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useResumenHistorico(alcance: Alcance, anio: number): EstadoHistorico {
  const [estado, setEstado] = useState<Pick<EstadoHistorico, "historico" | "error">>({
    historico: undefined,
    error: null,
  });
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (alcance === "mes") {
      return;
    }
    let activo = true;
    setEstado({ historico: undefined, error: null });
    adaptadores.finanzas
      .consultarResumenHistorico(alcance, anio)
      .then((historico) => {
        if (activo) {
          setEstado({ historico, error: null });
        }
      })
      .catch((reason: unknown) => {
        if (activo) {
          const error = reason instanceof Error ? reason.message : "No se pudo cargar el periodo.";
          setEstado({ historico: undefined, error });
        }
      });
    return () => {
      activo = false;
    };
  }, [alcance, anio, intento]);

  return { ...estado, reintentar: useCallback(() => setIntento((actual) => actual + 1), []) };
}
