import type { ReactNode } from "react";
import { Search, Star } from "lucide-react";
import { Link, useLocation } from "react-router";
import type { SeccionFavorita } from "../../domain/PreferenciasUi";
import { usarMocks } from "../../infrastructure/composition";
import { claseFocoInterno } from "../components/foco";
import { IndicadorMock } from "../components/IndicadorMock";
import { LaraLogo } from "../components/LaraLogo";
import { Recientes, type RecientesProps } from "./Recientes";
import { seccionActiva, type GrupoSecciones, type Seccion, type Subseccion } from "./secciones";

interface BarraLateralProps {
  grupos: GrupoSecciones[];
  mini: boolean;
  favoritos: SeccionFavorita[];
  recientes: RecientesProps;
  /** Botón de ocultar, fijar o cerrar; no se muestra en la barra de solo íconos. */
  control?: ReactNode;
  menu: ReactNode;
  onNavegar: () => void;
  onAlternarFavorito: (seccion: SeccionFavorita) => void;
  onBuscar: () => void;
}

const claseEnlace = `flex min-h-11 min-w-0 flex-1 items-center gap-2.5 rounded-pill text-sm ${claseFocoInterno}`;

function estadoEnlace(esLaRuta: boolean, contieneRuta: boolean): string {
  if (esLaRuta) {
    return "bg-accent font-bold text-accent-ink";
  }
  return contieneRuta ? "bg-surface-active font-bold text-text" : "text-text-2 hover:bg-surface-hover";
}

/**
 * Contenido de la barra lateral de la maqueta: marca, buscador, secciones con favoritos, recientes y
 * menú del nombre. El contenedor (fija, asomada o desplegable) lo pone el shell.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function BarraLateral({
  grupos,
  mini,
  favoritos,
  recientes,
  control,
  menu,
  onNavegar,
  onAlternarFavorito,
  onBuscar,
}: BarraLateralProps) {
  const { pathname } = useLocation();

  function enlaceSubseccion(hijo: Subseccion) {
    const activa = pathname === hijo.ruta;
    return (
      <li key={hijo.ruta}>
        <Link
          aria-current={activa ? "page" : undefined}
          aria-label={mini ? hijo.etiqueta : undefined}
          className={`${claseEnlace} ${mini ? "justify-center" : "px-3"} ${estadoEnlace(activa, false)}`}
          onClick={onNavegar}
          title={mini ? hijo.etiqueta : undefined}
          to={hijo.ruta}
        >
          {mini && hijo.sigla ? (
            <span className="text-xs font-bold">{hijo.sigla}</span>
          ) : (
            <hijo.icono aria-hidden="true" className="size-4 shrink-0" strokeWidth={1.9} />
          )}
          {!mini && <span className="truncate">{hijo.etiqueta}</span>}
        </Link>
      </li>
    );
  }

  function fila(seccion: Seccion) {
    const activa = seccionActiva(seccion, pathname);
    const esLaRuta = pathname === seccion.ruta;
    const favorita = seccion.favorito ? favoritos.includes(seccion.favorito) : false;
    const conEstrella = !mini && seccion.favorito !== undefined;
    return (
      <li key={seccion.ruta}>
        <div className="group/fila relative flex">
          <Link
            aria-current={esLaRuta ? "page" : activa ? "true" : undefined}
            aria-label={mini ? seccion.etiqueta : undefined}
            className={`${claseEnlace} ${mini ? "justify-center" : "pl-3"} ${conEstrella ? "pr-11" : "pr-3"} ${estadoEnlace(esLaRuta, activa)}`}
            onClick={() => {
              seccion.onClick?.();
              onNavegar();
            }}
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
              className={`absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-pill group-focus-within/fila:opacity-100 group-hover/fila:opacity-100 pointer-coarse:opacity-100 ${favorita ? "opacity-100" : "opacity-0"} ${esLaRuta ? "text-accent-ink" : "text-text-2"} ${claseFocoInterno}`}
              onClick={() => seccion.favorito && onAlternarFavorito(seccion.favorito)}
              type="button"
            >
              <Star aria-hidden="true" className={`size-4 ${favorita ? "fill-current" : ""}`} strokeWidth={1.9} />
            </button>
          )}
        </div>
        {activa && seccion.hijos && (
          <ul className={`m-0 flex list-none flex-col gap-0.5 p-0 pt-0.5 ${mini ? "" : "pl-4"}`}>
            {seccion.hijos.map(enlaceSubseccion)}
          </ul>
        )}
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
        aria-label="Buscar"
        className={`flex min-h-11 items-center gap-2 rounded-pill border border-border bg-glass text-sm text-text-2 ${mini ? "justify-center" : "px-3"} ${claseFocoInterno}`}
        onClick={onBuscar}
        type="button"
      >
        <Search aria-hidden="true" className="size-4" strokeWidth={1.9} />
        {!mini && (
          <>
            Buscar
            <kbd aria-hidden="true" className="ml-auto font-sans text-label">
              ⌘K
            </kbd>
          </>
        )}
      </button>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <nav aria-label="Principal" className="flex flex-col gap-3">
          {grupos.map((grupo) => (
            <div key={grupo.titulo ?? "secciones"}>
              {grupo.titulo && (
                <h2
                  className={`m-0 px-3 pb-1 text-label font-bold uppercase text-text-2 ${mini ? "sr-only" : ""}`}
                >
                  {grupo.titulo}
                </h2>
              )}
              <ul className="m-0 flex list-none flex-col gap-0.5 p-0">{grupo.items.map(fila)}</ul>
            </div>
          ))}
        </nav>
        {!mini && <Recientes {...recientes} />}
      </div>
      {menu}
    </div>
  );
}
