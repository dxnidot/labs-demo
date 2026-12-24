import { useState, type PointerEvent } from "react";
import type { PosicionChat } from "../../domain/PreferenciasUi";

/** Zona de soltar bajo el puntero, como en la maqueta; fuera de ellas no se mueve. */
export function zonaEn(x: number, y: number, ancho: number, alto: number): PosicionChat | null {
  if (y > alto * 0.6 && x < ancho * 0.8) {
    return "abajo";
  }
  return x > ancho * 0.5 ? "derecha" : null;
}

const umbral = 8;

/**
 * Arrastre del panel de chat desde su título con eventos de puntero.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useArrastrePanel(onSoltar: (posicion: PosicionChat) => void) {
  const [origen, setOrigen] = useState<{ x: number; y: number } | null>(null);
  const [arrastrando, setArrastrando] = useState(false);
  const [zona, setZona] = useState<PosicionChat | null>(null);

  function terminar() {
    setOrigen(null);
    setArrastrando(false);
    setZona(null);
  }

  return {
    arrastrando,
    zona,
    propiedades: {
      onPointerDown: (evento: PointerEvent) => {
        if (evento.button === 0) {
          evento.currentTarget.setPointerCapture?.(evento.pointerId);
          setOrigen({ x: evento.clientX, y: evento.clientY });
        }
      },
      onPointerMove: (evento: PointerEvent) => {
        if (!origen) {
          return;
        }
        if (arrastrando || Math.hypot(evento.clientX - origen.x, evento.clientY - origen.y) >= umbral) {
          setArrastrando(true);
          setZona(zonaEn(evento.clientX, evento.clientY, window.innerWidth, window.innerHeight));
        }
      },
      onPointerUp: () => {
        if (arrastrando && zona) {
          onSoltar(zona);
        }
        terminar();
      },
      onPointerCancel: terminar,
    },
  };
}
