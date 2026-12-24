import { useRef, useState, type PointerEvent } from "react";
import type { IdWidget } from "../../domain/Widgets";

/** Sobre qué está el puntero: un widget visible o el catálogo (para quitar). */
export type DestinoArrastre = IdWidget | "catalogo" | null;

const umbral = 8;
const margenDesplazamiento = 80;

function destinoEn(x: number, y: number): DestinoArrastre {
  const elemento = document.elementFromPoint?.(x, y)?.closest<HTMLElement>("[data-widget], [data-catalogo]");
  if (!elemento) {
    return null;
  }
  return (elemento.dataset.widget as IdWidget | undefined) ?? "catalogo";
}

/** El primer antecesor que realmente se desplaza (cambia según el ancho de la ventana). */
function contenedorDesplazable(origen: Element): Element | null {
  let actual = origen.parentElement;
  while (actual && !(actual.scrollHeight > actual.clientHeight && /auto|scroll/.test(getComputedStyle(actual).overflowY))) {
    actual = actual.parentElement;
  }
  return actual;
}

/** Al arrastrar cerca del borde se desplaza la página: en táctil no hay rueda para alcanzar el resto. */
function desplazar(origen: Element, y: number): void {
  const paso = y < margenDesplazamiento ? -20 : y > window.innerHeight - margenDesplazamiento ? 20 : 0;
  if (paso) {
    contenedorDesplazable(origen)?.scrollBy?.(0, paso);
  }
}

/**
 * Arrastre de widgets con eventos de puntero (mouse y táctil), sin librería.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useArrastreWidgets(onSoltar: (id: IdWidget, destino: DestinoArrastre) => void) {
  const origen = useRef<{ id: IdWidget; x: number; y: number } | null>(null);
  const movido = useRef(false);
  const [arrastrado, setArrastrado] = useState<IdWidget | null>(null);
  const [destino, setDestino] = useState<DestinoArrastre>(null);

  function terminar() {
    origen.current = null;
    setArrastrado(null);
    setDestino(null);
  }

  return {
    arrastrado,
    destino,
    /** Verdadero si el último gesto fue un arrastre: su "click" no debe hacer nada más. */
    huboArrastre: () => movido.current,
    propiedades: (id: IdWidget) => ({
      onPointerDown: (evento: PointerEvent) => {
        if (evento.button === 0) {
          evento.currentTarget.setPointerCapture?.(evento.pointerId);
          origen.current = { id, x: evento.clientX, y: evento.clientY };
          movido.current = false;
        }
      },
      onPointerMove: (evento: PointerEvent) => {
        const inicio = origen.current;
        if (!inicio) {
          return;
        }
        movido.current ||= Math.hypot(evento.clientX - inicio.x, evento.clientY - inicio.y) >= umbral;
        if (movido.current) {
          setArrastrado(inicio.id);
          setDestino(destinoEn(evento.clientX, evento.clientY));
          desplazar(evento.currentTarget, evento.clientY);
        }
      },
      onPointerUp: (evento: PointerEvent) => {
        if (origen.current && movido.current) {
          onSoltar(origen.current.id, destinoEn(evento.clientX, evento.clientY));
        }
        terminar();
      },
      onPointerCancel: terminar,
    }),
  };
}
