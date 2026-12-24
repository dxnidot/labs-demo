import type { Alcance, Moneda } from "../domain/MovimientoFinanciero";
import { claseFocoInterno } from "./components/foco";
import { SelectorPeriodo } from "./components/SelectorPeriodo";

const monedas: readonly Moneda[] = ["MXN", "USD"];
const alcances: ReadonlyArray<{ id: Alcance; nombre: string }> = [
  { id: "mes", nombre: "Mes" },
  { id: "anio", nombre: "Año" },
  { id: "todo", nombre: "Todo" },
];

interface FinanzasEncabezadoAccionesProps {
  moneda: Moneda;
  onCambiarMoneda: (moneda: Moneda) => void;
  onCambiarPeriodo: (periodo: string) => void;
  periodo: string;
  /** Solo el Resumen ofrece Mes / Año / Todo; el resto de pantallas es mensual. */
  alcance?: Alcance;
  onCambiarAlcance?: (alcance: Alcance) => void;
}

/**
 * Acciones del encabezado compartidas por las pantallas de Finanzas que dependen del periodo: selector
 * de mes con flechas y alternador de moneda MXN/USD.
 * @author Daniel Tovar
 * @since 2026-10-11
 * @modified Daniel Tovar 2026-12-24 Selector Mes / Año / Todo en el Resumen.
 */
export function FinanzasEncabezadoAcciones({
  moneda,
  onCambiarMoneda,
  onCambiarPeriodo,
  periodo,
  alcance = "mes",
  onCambiarAlcance,
}: FinanzasEncabezadoAccionesProps) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {onCambiarAlcance && (
        <div aria-label="Alcance" className="inline-flex gap-0.5 rounded-pill border border-border bg-glass p-0.75" role="group">
          {alcances.map((opcion) => (
            <button
              aria-pressed={alcance === opcion.id}
              className={`min-h-11 min-w-16 rounded-pill px-3 max-shell:min-w-12 text-sm font-semibold text-text-2 hover:bg-surface-hover aria-pressed:bg-accent aria-pressed:text-accent-ink ${claseFocoInterno}`}
              key={opcion.id}
              onClick={() => onCambiarAlcance(opcion.id)}
              type="button"
            >
              {opcion.nombre}
            </button>
          ))}
        </div>
      )}
      {alcance !== "todo" && (
        // En estrecho va al final: así el alcance y la moneda comparten fila.
        <div className="max-shell:order-last">
          <SelectorPeriodo onCambiar={onCambiarPeriodo} periodo={periodo} unidad={alcance} />
        </div>
      )}
      <div
        aria-label="Moneda"
        className="inline-flex rounded-pill border border-border p-0.75"
        role="group"
      >
        {monedas.map((opcion) => (
          <button
            aria-pressed={moneda === opcion}
            className={`min-h-11 min-w-11 rounded-pill px-3 font-mono text-xs shell:min-h-7.5 shell:min-w-0 ${claseFocoInterno} ${
              moneda === opcion ? "bg-accent text-accent-ink" : "text-muted-foreground"
            }`}
            key={opcion}
            onClick={() => onCambiarMoneda(opcion)}
            type="button"
          >
            {opcion}
          </button>
        ))}
      </div>
    </div>
  );
}
