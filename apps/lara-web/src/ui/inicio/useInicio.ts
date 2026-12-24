import { useCallback, useEffect, useState } from "react";
import type { EventoCalendario } from "../../domain/EventoCalendario";
import type { Indicadores } from "../../domain/Indicadores";
import type { ResumenCategoriaFinanciera } from "../../domain/MovimientoFinanciero";
import type { Tarjeta } from "../../domain/Tarjeta";
import { adaptadores } from "../../infrastructure/composition";

export interface DatosInicio {
  indicadores: Indicadores | null;
  tarjetas: Tarjeta[];
  /** Cortes y pagos de los próximos 7 días. */
  semana: EventoCalendario[];
  categorias: ResumenCategoriaFinanciera[];
}

/**
 * Carga lo que muestran las tarjetas de Inicio; sin permiso de finanzas no consulta nada.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useInicio(activo: boolean, hoy: string) {
  const [datos, setDatos] = useState<DatosInicio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [intento, setIntento] = useState(0);

  useEffect(() => {
    if (!activo) {
      return;
    }
    let vigente = true;
    setError(null);
    const { finanzas, indicadores } = adaptadores;
    Promise.all([
      indicadores.obtener(),
      finanzas.listarTarjetas(),
      finanzas.consultarCalendario(hoy, 7),
      finanzas.consultarResumenMensual(hoy.slice(0, 7)),
    ])
      .then(([cifras, tarjetas, semana, categorias]) => {
        if (vigente) {
          setDatos({ indicadores: cifras, tarjetas, semana, categorias });
        }
      })
      .catch((reason: unknown) => {
        if (vigente) {
          setError(reason instanceof Error ? reason.message : "No se pudo cargar el inicio.");
        }
      });
    return () => {
      vigente = false;
    };
  }, [activo, hoy, intento]);

  return { datos, error, reintentar: useCallback(() => setIntento((actual) => actual + 1), []) };
}
