import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { GripHorizontal, Plus } from "lucide-react";
import { colocarWidget, nombresWidgets, quitarWidgets, type IdWidget } from "../../domain/Widgets";
import { claseFoco } from "../components/foco";
import { useArrastreWidgets, type DestinoArrastre } from "./useArrastreWidgets";

interface CuadriculaWidgetsProps {
  orden: IdWidget[];
  onCambiarOrden: (orden: IdWidget[]) => void;
  contenido: Partial<Record<IdWidget, ReactNode>>;
  /** Widgets que esta vista puede mostrar. */
  catalogo: IdWidget[];
  /** Nombre accesible de la lista. */
  etiqueta: string;
}

const anchos: Record<IdWidget, string> = {
  "proximo-pago": "wide:col-span-6",
  cifras: "wide:col-span-6",
  grafica: "wide:col-span-3",
  categorias: "wide:col-span-3",
  "proximos-pagos": "wide:col-span-3",
  movimientos: "wide:col-span-3",
  "trading-mx": "wide:col-span-2",
  "trading-usa": "wide:col-span-2",
  total: "wide:col-span-2",
  "cal-mes": "wide:col-span-6",
  "cal-proximos": "wide:col-span-3",
  "cal-meses": "wide:col-span-3",
  "ini-patrimonio": "wide:col-span-3",
  "ini-presupuesto": "wide:col-span-3",
  "ini-tarjetas": "wide:col-span-3",
  "ini-calendario": "wide:col-span-3",
  "ini-categorias": "wide:col-span-3",
  "ini-acciones": "wide:col-span-3",
};

/**
 * Cuadrícula reordenable de la maqueta: cada widget se mueve desde su asa (arrastrando o con las
 * flechas) y se quita soltándolo en el catálogo o con Suprimir; del catálogo se vuelve a agregar.
 * @author Daniel Tovar
 * @since 2026-12-24
 * @modified Daniel Tovar 2026-12-24 El catálogo depende de la vista.
 */
export function CuadriculaWidgets({ orden, onCambiarOrden, contenido, catalogo, etiqueta }: CuadriculaWidgetsProps) {
  const [anuncio, setAnuncio] = useState("");
  const porEnfocar = useRef<string | null>(null);
  const raiz = useRef<HTMLDivElement>(null);
  const ocultos = catalogo.filter((id) => !orden.includes(id));

  useEffect(() => {
    // Al reordenar, React mueve el nodo y el navegador puede soltar el foco.
    if (porEnfocar.current) {
      raiz.current?.querySelector<HTMLElement>(`[data-foco="${porEnfocar.current}"]`)?.focus();
      porEnfocar.current = null;
    }
  }, [orden]);

  function colocar(id: IdWidget, indice: number) {
    const siguiente = colocarWidget(orden, id, indice);
    onCambiarOrden(siguiente);
    setAnuncio(`${nombresWidgets[id]} en la posición ${siguiente.indexOf(id) + 1} de ${siguiente.length}.`);
  }

  function quitar(id: IdWidget) {
    onCambiarOrden(quitarWidgets(orden, [id]));
    setAnuncio(`${nombresWidgets[id]} quitado.`);
  }

  function soltar(id: IdWidget, destino: DestinoArrastre) {
    if (destino === "catalogo") {
      quitar(id);
    } else if (destino && destino !== id) {
      colocar(id, orden.indexOf(destino));
    }
  }

  const arrastre = useArrastreWidgets(soltar);

  function alTeclear(evento: KeyboardEvent, id: IdWidget) {
    const pasos: Record<string, number> = { ArrowUp: -1, ArrowLeft: -1, ArrowDown: 1, ArrowRight: 1 };
    const indice = orden.indexOf(id);
    const paso = pasos[evento.key];
    if (paso && indice + paso >= 0 && indice + paso < orden.length) {
      porEnfocar.current = `asa-${id}`;
      colocar(id, indice + paso);
    } else if (evento.key === "Delete") {
      porEnfocar.current = `catalogo-${id}`;
      quitar(id);
    }
    if (paso || evento.key === "Delete") {
      evento.preventDefault();
    }
  }

  return (
    <div className="flex flex-col gap-4" ref={raiz}>
      {orden.length === 0 && (
        <p className="m-0 rounded-card border border-dashed border-border px-5 py-4 text-compact text-faint">
          No hay widgets visibles. Agrégalos del catálogo o pídeselo a Lara.
        </p>
      )}
      <ul aria-label={etiqueta} className="m-0 grid list-none grid-cols-1 gap-4 p-0 wide:grid-cols-6">
        {orden.map((id) => (
          <li
            aria-label={nombresWidgets[id]}
            className={`group/widget relative flex min-w-0 flex-col *:last:flex-1 ${anchos[id]} ${arrastre.arrastrado === id ? "opacity-45" : ""} ${arrastre.destino === id && arrastre.arrastrado !== id ? "rounded-card outline-2 outline-offset-2 outline-dashed outline-accent-text" : ""}`}
            data-widget={id}
            key={id}
          >
            <button
              {...arrastre.propiedades(id)}
              aria-label={`Mover ${nombresWidgets[id]}: arrástralo, usa las flechas o Suprimir para quitarlo`}
              className={`absolute left-1/2 top-0 z-10 flex h-6 w-11 -translate-x-1/2 cursor-grab touch-none items-center justify-center rounded-pill text-text opacity-80 hover:opacity-100 focus-visible:opacity-100 active:cursor-grabbing group-hover/widget:opacity-100 pointer-coarse:h-11 ${claseFoco}`}
              data-foco={`asa-${id}`}
              onKeyDown={(evento) => alTeclear(evento, id)}
              type="button"
            >
              <span className="rounded-pill bg-surface px-1.5">
                <GripHorizontal aria-hidden="true" className="size-4" />
              </span>
            </button>
            {contenido[id]}
          </li>
        ))}
      </ul>

      <section
        aria-label="Catálogo de widgets"
        className={`flex flex-wrap items-center gap-2 rounded-card border border-dashed p-3 ${arrastre.destino === "catalogo" ? "border-accent-text bg-surface-active" : "border-border"} ${ocultos.length === 0 && !arrastre.arrastrado ? "hidden" : ""}`}
        data-catalogo=""
      >
        <span className="text-label font-bold uppercase text-text-2">
          {arrastre.arrastrado && orden.includes(arrastre.arrastrado) ? "Soltar aquí para quitar" : "Catálogo"}
        </span>
        {ocultos.map((id) => (
          <button
            {...arrastre.propiedades(id)}
            aria-label={`Agregar ${nombresWidgets[id]}`}
            className={`flex min-h-11 cursor-grab touch-none items-center gap-1.5 rounded-pill border border-border bg-glass px-3 text-sm font-semibold hover:bg-surface-hover ${claseFoco}`}
            data-foco={`catalogo-${id}`}
            key={id}
            onClick={() => {
              if (!arrastre.huboArrastre()) {
                colocar(id, orden.length);
              }
            }}
            type="button"
          >
            <Plus aria-hidden="true" className="size-4" />
            {nombresWidgets[id]}
          </button>
        ))}
      </section>
      <p aria-live="polite" className="sr-only">
        {anuncio}
      </p>
    </div>
  );
}
