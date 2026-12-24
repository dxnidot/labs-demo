import { useRef } from "react";

/**
 * Para un diálogo de Radix abierto sin su Trigger: recuerda quién tenía el foco y se lo devuelve al
 * cerrar. `omitir()` evita devolverlo cuando el cierre abre otro diálogo que ya toma el foco.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useFocoDevuelto(alternativa?: () => HTMLElement | null) {
  const origen = useRef<Element | null>(null);
  const omitido = useRef(false);

  return {
    omitir: () => {
      omitido.current = true;
    },
    propiedades: {
      onOpenAutoFocus: () => {
        origen.current = document.activeElement;
        omitido.current = false;
      },
      onCloseAutoFocus: (evento: Event) => {
        evento.preventDefault();
        if (omitido.current) {
          return;
        }
        const anterior = origen.current;
        const destino = anterior instanceof HTMLElement && anterior.isConnected ? anterior : alternativa?.();
        destino?.focus();
      },
    },
  };
}
