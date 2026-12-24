import { useState } from "react";
import { Calculator, ChartColumn, FileText, ListChecks, Scale, Workflow } from "lucide-react";
import { claseFoco } from "../components/foco";
import { PageLayout } from "../components/PageLayout";

/** Propuestas del boceto de la maqueta; no hay nada construido detrás. */
const propuestas = [
  {
    icono: FileText,
    titulo: "Facturas y comprobantes",
    destacadas: [1, 0, 0],
    descripcion: "Guarda facturas y recibos. Lara los lee y extrae proveedor, monto y fecha.",
    etiquetas: ["Visor de documentos", "Lectura automática"],
  },
  {
    icono: Scale,
    titulo: "Conciliación de movimientos",
    destacadas: [0, 1, 0],
    descripcion: "Importas el estado de cuenta y Lara empareja cada movimiento con su comprobante. Marca lo que no cuadra.",
    etiquetas: ["Importar movimientos", "Revisión guiada"],
  },
  {
    icono: ChartColumn,
    titulo: "Impuestos y obligaciones",
    destacadas: [1, 0, 1],
    descripcion: "Calendario de pagos fiscales, estimado del periodo y recordatorios.",
    etiquetas: ["Calendario", "Avisos"],
  },
  {
    icono: ListChecks,
    titulo: "Categorías y reglas",
    destacadas: [0, 1, 0],
    descripcion: "Reglas que clasifican solas («Gasolinera → Transporte»). Lara propone reglas nuevas.",
    etiquetas: ["Reglas", "Sugerencias de Lara"],
  },
  {
    icono: Calculator,
    titulo: "Reportes contables",
    destacadas: [1, 0, 1],
    descripcion: "Ingresos contra gastos, balance simple, por año y de por vida. Exportable.",
    etiquetas: ["Periodos", "Exportar"],
  },
  {
    icono: Workflow,
    titulo: "Automatizaciones",
    destacadas: [1, 1, 0],
    descripcion: "Flujos: si llega un documento, léelo, categorízalo, agenda el pago y avísame.",
    etiquetas: ["Disparadores", "Acciones de Lara"],
  },
];

const anchos = ["w-3/4", "w-2/3", "w-1/2"];

/** Dibujo esquemático de cada propuesta: solo decora. */
function Boceto({ destacadas }: { destacadas: number[] }) {
  return (
    <span aria-hidden="true" className="flex flex-col gap-1.5 rounded-inner bg-surface-hover p-2">
      {destacadas.map((destacada, i) => (
        <span className={`h-1.5 rounded-pill ${destacada ? "w-2/5 bg-accent-text" : `${anchos[i]} bg-border-strong`}`} key={i} />
      ))}
      <span className="h-1.5 w-1/2 rounded-pill bg-border-strong" />
    </span>
  );
}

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
      acciones={<span className="rounded-pill bg-accent/20 px-2.5 py-0.5 text-xs font-bold">Boceto</span>}
      anchoColumna
      subtitulo="Boceto descriptivo: marca «Me interesa» en lo que quieras explorar. Nada de esto está construido todavía."
      titulo="Contabilidad"
    >
      <ul aria-label="Propuestas de contabilidad" className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 wide:grid-cols-3">
        {propuestas.map(({ icono: Icono, titulo, descripcion, etiquetas, destacadas }) => {
          const marcada = interes.includes(titulo);
          return (
            <li className="flex min-w-0 flex-col gap-2 rounded-card border border-border bg-glass p-3.5" key={titulo}>
              <h2 className="m-0 flex items-center gap-2 text-base font-semibold">
                <Icono aria-hidden="true" className="size-4.5 shrink-0 text-accent-text" strokeWidth={1.9} />
                {titulo}
              </h2>
              <Boceto destacadas={destacadas} />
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
