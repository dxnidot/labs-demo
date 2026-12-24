import { Link, useLocation } from "react-router";
import { claseFocoInterno } from "../components/foco";
import { seccionActiva, type Seccion } from "./secciones";

/**
 * Barra inferior de favoritos; el shell solo la muestra si hay al menos un favorito.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function BarraFavoritos({ secciones }: { secciones: Seccion[] }) {
  const { pathname } = useLocation();
  return (
    <nav aria-label="Favoritos" className="flex min-w-0 flex-1 justify-center pb-3 pt-1">
      <ul className="m-0 flex max-w-full list-none gap-1 overflow-x-auto rounded-pill border border-border bg-glass p-1 shadow-card">
        {secciones.map((seccion) => (
          <li key={seccion.ruta}>
            <Link
              aria-current={seccionActiva(seccion, pathname) ? "page" : undefined}
              className={`flex min-h-11 min-w-11 items-center justify-center gap-1.5 rounded-pill px-3.5 text-sm font-semibold text-text-2 aria-[current=page]:bg-accent aria-[current=page]:text-accent-ink ${claseFocoInterno}`}
              to={seccion.ruta}
            >
              <seccion.icono aria-hidden="true" className="size-4" strokeWidth={1.9} />
              <span className="max-shell:sr-only">{seccion.etiqueta}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
