import type { ReactNode } from "react";
import { Search, Star } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { SeccionFavorita } from "../../domain/PreferenciasUi";
import { usarMocks } from "../../infrastructure/composition";
import { claseFocoInterno } from "../components/foco";
import { IndicadorMock } from "../components/IndicadorMock";
import { LaraLogo } from "../components/LaraLogo";
import { seccionActiva, type Seccion } from "./secciones";

interface BarraLateralProps {
  secciones: Seccion[];
  mini: boolean;
  favoritos: SeccionFavorita[];
  /** Botón de ocultar, fijar o cerrar; no se muestra en la barra de solo íconos. */
  control?: ReactNode;
  menu: ReactNode;
  onNavegar: () => void;
  onAlternarFavorito: (seccion: SeccionFavorita) => void;
  onBuscar: () => void;
}

const claseEnlace = `flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-pill text-sm ${claseFocoInterno}`;

/**
 * Contenido de la barra lateral de la maqueta: marca, buscador, secciones con favoritos y menú del
 * nombre. El contenedor (fija, asomada o desplegable) lo pone el shell.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function BarraLateral({
  secciones,
  mini,
  favoritos,
  control,
  menu,
  onNavegar,
  onAlternarFavorito,
  onBuscar,
}: BarraLateralProps) {
  const { pathname } = useLocation();

  function fila(seccion: Seccion) {
    const activa = seccionActiva(seccion, pathname);
    const enSuRuta = pathname === seccion.ruta ? "page" : "true";
    const favorita = seccion.favorito ? favoritos.includes(seccion.favorito) : false;
    const conEstrella = !mini && seccion.favorito !== undefined;
    return (
      <li key={seccion.ruta}>
        <div className="group/fila relative flex">
          <Link
            aria-current={activa ? enSuRuta : undefined}
            aria-label={mini ? seccion.etiqueta : undefined}
            className={`${claseEnlace} ${mini ? "justify-center" : "pl-3"} ${conEstrella ? "pr-11" : "pr-3"} ${activa ? "bg-accent font-bold text-accent-ink" : "text-text-2 hover:bg-surface-hover"}`}
            onClick={onNavegar}
            title={mini ? seccion.etiqueta : undefined}
            to={seccion.ruta}
          >
            <seccion.icono aria-hidden="true" className="size-4.5 shrink-0" strokeWidth={1.9} />
            {!mini && <span className="truncate">{seccion.etiqueta}</span>}
          </Link>
          {conEstrella && seccion.favorito && (
            <button
              aria-label={`Favorito: ${seccion.etiqueta}`}
              aria-pressed={favorita}
              className={`absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-pill group-focus-within/fila:opacity-100 group-hover/fila:opacity-100 pointer-coarse:opacity-100 ${favorita ? "opacity-100" : "opacity-0"} ${activa ? "text-accent-ink" : "text-text-2"} ${claseFocoInterno}`}
              onClick={() => seccion.favorito && onAlternarFavorito(seccion.favorito)}
              type="button"
            >
              <Star aria-hidden="true" className={`size-4 ${favorita ? "fill-current" : ""}`} strokeWidth={1.9} />
            </button>
          )}
        </div>
      </li>
    );
  }

  return (
    <div className="flex h-full min-h-0 w-full flex-col gap-2 px-3 py-4">
      <div className={`flex min-h-11 items-center gap-2 ${mini ? "justify-center" : "pl-1.5"}`}>
        <LaraLogo />
        {!mini && <span className="text-brand font-extrabold">Lara</span>}
        {!mini && <span className="ml-auto">{control}</span>}
      </div>
      <div className={`flex empty:hidden ${mini ? "justify-center" : "px-1.5"}`}>
        <IndicadorMock activo={usarMocks} />
      </div>
      <button
        aria-keyshortcuts="Meta+K Control+K"
        aria-label={mini ? "Buscar" : undefined}
        className={`flex min-h-11 items-center gap-2 rounded-pill border border-border bg-glass text-sm text-text-2 ${mini ? "justify-center" : "px-3"} ${claseFocoInterno}`}
        onClick={onBuscar}
        type="button"
      >
        <Search aria-hidden="true" className="size-4" strokeWidth={1.9} />
        {!mini && (
          <>
            Buscar
            <kbd className="ml-auto font-sans text-label">
              ⌘K
            </kbd>
          </>
        )}
      </button>
      <nav aria-label="Principal" className="min-h-0 flex-1 overflow-y-auto">
        <ul className="m-0 flex list-none flex-col gap-0.5 p-0">{secciones.map(fila)}</ul>
      </nav>
      {menu}
    </div>
  );
}
