import { temasUi, type PreferenciaTema } from "../../domain/Apariencia";
import { claseFoco } from "./foco";

interface SelectorModoProps {
  tema: PreferenciaTema;
  onCambiar: (tema: PreferenciaTema) => void;
}

const orden: PreferenciaTema[] = ["claro", "oscuro", "sistema"];
const opciones = orden.flatMap((id) => temasUi.filter((tema) => tema.id === id));

/**
 * Selector segmentado Claro / Oscuro / Sistema de la maqueta.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function SelectorModo({ tema, onCambiar }: SelectorModoProps) {
  return (
    <div aria-label="Modo" className="flex gap-0.5 rounded-pill border border-border bg-glass p-0.5" role="group">
      {opciones.map((opcion) => (
        <button
          aria-pressed={tema === opcion.id}
          className={`min-h-11 flex-1 rounded-pill px-3 text-compact font-semibold text-text-2 transition-colors hover:bg-surface-hover aria-pressed:bg-accent aria-pressed:text-accent-ink ${claseFoco}`}
          key={opcion.id}
          onClick={() => onCambiar(opcion.id)}
          type="button"
        >
          {opcion.nombre}
        </button>
      ))}
    </div>
  );
}
