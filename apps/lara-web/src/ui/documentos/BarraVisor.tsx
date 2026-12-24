import { useState, type ReactNode } from "react";
import { Code, Columns2, Copy, Eye, Minus, Plus } from "lucide-react";
import { Tooltip } from "radix-ui";
import { claseFoco } from "../components/foco";
import type { ModoVista } from "./VisorMarkdown";

const claseIcono = `flex size-11 items-center justify-center rounded-pill text-text-2 hover:bg-surface-hover aria-pressed:bg-accent aria-pressed:text-accent-ink ${claseFoco}`;

const modos = [
  { id: "vista", nombre: "Vista previa", Icono: Eye },
  { id: "codigo", nombre: "Código", Icono: Code },
  { id: "dividido", nombre: "Dividido (código y vista previa)", Icono: Columns2 },
] as const;

function ConAyuda({ texto, children }: { texto: string; children: ReactNode }) {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>{children}</Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Content className="z-50 rounded-inner bg-text px-2.5 py-1.5 text-xs font-semibold text-bg shadow-pop" sideOffset={6}>
          {texto}
        </Tooltip.Content>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

export function ControlZoom({ zoom, onCambiar }: { zoom: number; onCambiar: (zoom: number) => void }) {
  const porciento = Math.round(zoom * 100);
  return (
    <div aria-label="Zoom" className="flex items-center gap-1" role="group">
      <button aria-label="Alejar" className={claseIcono} disabled={porciento <= 70} onClick={() => onCambiar(zoom - 0.1)} type="button">
        <Minus aria-hidden="true" className="size-4" />
      </button>
      <span aria-live="polite" className="num min-w-12 text-center text-sm">
        {porciento} %
      </span>
      <button aria-label="Acercar" className={claseIcono} disabled={porciento >= 150} onClick={() => onCambiar(zoom + 0.1)} type="button">
        <Plus aria-hidden="true" className="size-4" />
      </button>
    </div>
  );
}

/**
 * Modos de vista del Markdown (íconos con tooltip) y botón de copiar el código.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function ControlesMarkdown({
  modo,
  contenido,
  onCambiar,
}: {
  modo: ModoVista;
  contenido: string;
  onCambiar: (modo: ModoVista) => void;
}) {
  const [aviso, setAviso] = useState("");

  function copiar() {
    Promise.resolve()
      .then(() => navigator.clipboard.writeText(contenido))
      .then(() => setAviso("¡Copiado!"))
      .catch(() => setAviso("No se pudo copiar."));
  }

  return (
    <Tooltip.Provider delayDuration={300}>
      <div aria-label="Modo de vista" className="flex gap-0.5 rounded-pill border border-border" role="group">
        {modos.map(({ id, nombre, Icono }) => (
          <ConAyuda key={id} texto={nombre}>
            <button aria-label={nombre} aria-pressed={modo === id} className={claseIcono} onClick={() => onCambiar(id)} type="button">
              <Icono aria-hidden="true" className="size-4" strokeWidth={1.9} />
            </button>
          </ConAyuda>
        ))}
      </div>
      <ConAyuda texto="Copiar código">
        <button aria-label="Copiar código" className={claseIcono} onClick={copiar} type="button">
          <Copy aria-hidden="true" className="size-4" strokeWidth={1.9} />
        </button>
      </ConAyuda>
      <span className="text-xs font-semibold text-text-2" role="status">
        {aviso}
      </span>
    </Tooltip.Provider>
  );
}
