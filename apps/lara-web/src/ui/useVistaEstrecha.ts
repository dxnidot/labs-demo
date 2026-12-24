import { useEffect, useState } from "react";

// Cortes de la maqueta. El primero es el mismo que --breakpoint-shell de index.css (47.5rem = 760px).
const consultaEstrecha = "(width < 47.5rem)";
const consultaBarraMini = "(width < 56.25rem)";
const consultaChatAbajo = "(width < 62.5rem)";

function coincide(consulta: string): boolean {
  return typeof window.matchMedia === "function" && window.matchMedia(consulta).matches;
}

function useConsultaMedios(consulta: string): boolean {
  const [cumple, setCumple] = useState(() => coincide(consulta));

  useEffect(() => {
    if (typeof window.matchMedia !== "function") {
      return;
    }
    const lista = window.matchMedia(consulta);
    const alCambiar = () => setCumple(lista.matches);
    lista.addEventListener("change", alCambiar);
    return () => lista.removeEventListener("change", alCambiar);
  }, [consulta]);

  return cumple;
}

/**
 * Indica si la ventana es más estrecha que 760px (la navegación pasa a menú desplegable).
 * @author Daniel Tovar
 * @since 2026-09-30
 * @modified Daniel Tovar 2026-10-10 La consulta usa el mismo corte en rem que el token shell de index.css.
 * @modified Daniel Tovar 2026-12-24 Corte en 760px y nuevo useBarraMini (900px), como la maqueta.
 */
export function useVistaEstrecha(): boolean {
  return useConsultaMedios(consultaEstrecha);
}

/**
 * Indica si la barra lateral debe quedarse en solo íconos (menos de 900px).
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useBarraMini(): boolean {
  return useConsultaMedios(consultaBarraMini);
}

/**
 * Indica si el chat debe ir abajo aunque se prefiera a la derecha (menos de 1000px).
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useChatSoloAbajo(): boolean {
  return useConsultaMedios(consultaChatAbajo);
}
