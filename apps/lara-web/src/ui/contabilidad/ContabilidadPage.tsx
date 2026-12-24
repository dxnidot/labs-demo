import { useState } from "react";
import { Calculator, ChartColumn, FileText, ListChecks, Scale, Workflow } from "lucide-react";
import { claseFoco } from "../components/foco";
import { PageLayout } from "../components/PageLayout";

/** Propuestas del boceto de la maqueta; no hay nada construido detrás. */
const propuestas = [
  {
    icono: FileText,
    titulo: "Facturas y comprobantes",
    descripcion: "Guarda facturas y recibos. Lara los lee y extrae proveedor, monto y fecha.",
    etiquetas: ["Visor de documentos", "Lectura automática"],
  },
  {
    icono: Scale,
    titulo: "Conciliación de movimientos",
    descripcion: "Importas el estado de cuenta y Lara empareja cada movimiento con su comprobante. Marca lo que no cuadra.",
    etiquetas: ["Importar movimientos", "Revisión guiada"],
  },
  {
    icono: ChartColumn,
    titulo: "Impuestos y obligaciones",
    descripcion: "Calendario de pagos fiscales, estimado del periodo y recordatorios.",
    etiquetas: ["Calendario", "Avisos"],
  },
  {
    icono: ListChecks,
    titulo: "Categorías y reglas",
    descripcion: "Reglas que clasifican solas («Gasolinera → Transporte»). Lara propone reglas nuevas.",
    etiquetas: ["Reglas", "Sugerencias de Lara"],
  },
  {
    icono: Calculator,
    titulo: "Reportes contables",
    descripcion: "Ingresos contra gastos, balance simple, por año y de por vida. Exportable.",
    etiquetas: ["Periodos", "Exportar"],
  },
  {
    icono: Workflow,
    titulo: "Automatizaciones",
    descripcion: "Flujos: si llega un documento, léelo, categorízalo, agenda el pago y avísame.",
    etiquetas: ["Disparadores", "Acciones de Lara"],
  },
];

/**
 * Pantalla Contabilidad de la maqueta: boceto descriptivo de seis opciones. «Me interesa» solo marca la
 * tarjeta mientras la pantalla está abierta: no se guarda ni se envía.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function ContabilidadPage() {
  const [interes, setInteres] = useState<string[]>([]);
  return (
    <PageLayout
      anchoColumna
      subtitulo="Boceto descriptivo: marca «Me interesa» en lo que quieras explorar. Nada de esto está construido todavía."
      titulo="Contabilidad"
    >
      <ul aria-label="Propuestas de contabilidad" className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 wide:grid-cols-3">
        {propuestas.map(({ icono: Icono, titulo, descripcion, etiquetas }) => {
          const marcada = interes.includes(titulo);
          return (
            <li className="flex min-w-0 flex-col gap-2 rounded-card border border-border bg-glass p-3.5" key={titulo}>
              <h2 className="m-0 flex items-center gap-2 text-base font-semibold">
                <Icono aria-hidden="true" className="size-4.5 shrink-0 text-accent-text" strokeWidth={1.9} />
                {titulo}
              </h2>
              <p className="m-0 text-sm">{descripcion}</p>
              <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
                {etiquetas.map((etiqueta) => (
                  <li className="rounded-pill border border-border px-2 py-0.5 text-label font-bold tracking-normal text-text-2" key={etiqueta}>
                    {etiqueta}
                  </li>
                ))}
              </ul>
              <button
                aria-label={`Me interesa: ${titulo}`}
                aria-pressed={marcada}
                className={`mt-auto min-h-11 rounded-pill border border-border-control px-3 text-sm font-bold aria-pressed:border-transparent aria-pressed:bg-accent aria-pressed:text-accent-ink ${claseFoco}`}
                onClick={() =>
                  setInteres((actual) => (marcada ? actual.filter((t) => t !== titulo) : [...actual, titulo]))
                }
                type="button"
              >
                {marcada ? "✓ Me interesa" : "Me interesa"}
              </button>
            </li>
          );
        })}
      </ul>
    </PageLayout>
  );
}
