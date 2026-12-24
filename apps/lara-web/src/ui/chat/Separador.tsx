import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { PosicionChat } from "../../domain/PreferenciasUi";
import { claseFocoInterno } from "../components/foco";

interface SeparadorProps {
  posicion: PosicionChat;
  valor: number;
  onCambiar: (valor: number) => void;
}

const anchoMinimo = 260;
const anchoMaximo = 760;
const altoMinimo = 200;

function maximo(posicion: PosicionChat): number {
  return posicion === "derecha" ? anchoMaximo : Math.round(window.innerHeight * 0.8);
}

function acotar(posicion: PosicionChat, valor: number): number {
  const minimo = posicion === "derecha" ? anchoMinimo : altoMinimo;
  return Math.round(Math.min(maximo(posicion), Math.max(minimo, valor)));
}

/**
 * Borde del panel de chat: cambia su ancho o su alto arrastrando o con las flechas.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function Separador({ posicion, valor, onCambiar }: SeparadorProps) {
  const inicio = useRef<{ puntero: number; valor: number } | null>(null);
  const derecha = posicion === "derecha";
  const punteroDe = (evento: PointerEvent) => (derecha ? evento.clientX : evento.clientY);

  function alTeclear(evento: KeyboardEvent) {
    const pasos: Record<string, number> = derecha
      ? { ArrowLeft: 30, ArrowRight: -30 }
      : { ArrowUp: 40, ArrowDown: -40 };
    const paso = pasos[evento.key];
    if (paso) {
      evento.preventDefault();
      onCambiar(acotar(posicion, valor + paso));
    }
  }

  return (
    <div
      aria-label={derecha ? "Ajustar ancho del chat" : "Ajustar alto del chat"}
      aria-orientation={derecha ? "vertical" : "horizontal"}
      aria-valuemax={maximo(posicion)}
      aria-valuemin={derecha ? anchoMinimo : altoMinimo}
      aria-valuenow={valor}
      className={`group/borde absolute z-10 flex touch-none items-center justify-center rounded-pill ${derecha ? "inset-y-0 -left-3 w-4 cursor-col-resize pointer-coarse:w-6" : "inset-x-0 -top-3 h-4 cursor-row-resize pointer-coarse:h-6"} ${claseFocoInterno}`}
      onKeyDown={alTeclear}
      onPointerDown={(evento) => {
        evento.currentTarget.setPointerCapture?.(evento.pointerId);
        inicio.current = { puntero: punteroDe(evento), valor };
      }}
      onPointerMove={(evento) => {
        if (inicio.current) {
          // Crece al alejar el borde del extremo fijo: hacia la izquierda o hacia arriba.
          onCambiar(acotar(posicion, inicio.current.valor + inicio.current.puntero - punteroDe(evento)));
        }
      }}
      onPointerUp={() => {
        inicio.current = null;
      }}
      role="separator"
      tabIndex={0}
    >
      <span
        aria-hidden="true"
        className={`rounded-pill bg-border-strong group-hover/borde:bg-accent group-focus-visible/borde:bg-accent ${derecha ? "h-11 w-1" : "h-1 w-14"}`}
      />
    </div>
  );
}
