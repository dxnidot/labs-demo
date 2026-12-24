import { ChevronLeft, ChevronRight } from "lucide-react";
import { etiquetaPeriodo, moverPeriodo } from "../finanzasFormato";
import { claseFocoInterno } from "./foco";

interface SelectorPeriodoProps {
  /** Periodo AAAA-MM. */
  periodo: string;
  onCambiar: (periodo: string) => void;
  /** Con "anio" las flechas saltan de año en año. */
  unidad?: "mes" | "anio";
}

const claseFlecha = `inline-flex size-11 items-center justify-center rounded-pill text-muted-foreground transition-colors hover:bg-surface-hover hover:text-text shell:size-7.5 ${claseFocoInterno}`;

/**
 * Selector de periodo con flechas "Mes anterior" y "Mes siguiente" y el mes en texto ("Septiembre 2026").
 * @author Daniel Tovar
 * @since 2026-10-10
 * @modified Daniel Tovar 2026-12-24 También recorre años.
 */
export function SelectorPeriodo({ periodo, onCambiar, unidad = "mes" }: SelectorPeriodoProps) {
  const anual = unidad === "anio";
  const paso = anual ? 12 : 1;
  const nombre = anual ? "Año" : "Mes";
  return (
    <div
      aria-label="Periodo"
      className="inline-flex items-center gap-0.5 rounded-pill border border-border p-0.75"
      role="group"
    >
      <button
        aria-label={`${nombre} anterior`}
        className={claseFlecha}
        onClick={() => onCambiar(moverPeriodo(periodo, -paso))}
        type="button"
      >
        <ChevronLeft aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="num min-w-32 text-center text-sm font-medium">
        {anual ? periodo.slice(0, 4) : etiquetaPeriodo(periodo)}
      </span>
      <button
        aria-label={`${nombre} siguiente`}
        className={claseFlecha}
        onClick={() => onCambiar(moverPeriodo(periodo, paso))}
        type="button"
      >
        <ChevronRight aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}
