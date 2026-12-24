import { useRef, type Ref } from "react";
import { ChevronUp, CircleHelp, LogOut, Settings } from "lucide-react";
import { Popover } from "radix-ui";
import { Link } from "react-router";
import type { Usuario } from "../../domain/Usuario";
import { SelectorColor } from "../apariencia/SelectorColor";
import { useApariencia } from "../apariencia/useApariencia";
import { claseFocoInterno } from "../components/foco";
import { SelectorModo } from "../components/SelectorModo";
import { usePreferenciasUi } from "../usePreferenciasUi";
import type { Destino } from "./secciones";

interface MenuUsuarioProps {
  usuario: Usuario;
  mini: boolean;
  botonRef?: Ref<HTMLButtonElement>;
  administracion: Destino[];
  onNavegar: () => void;
  onAbrirConfiguracion: () => void;
  onCerrarSesion: () => void;
}

const claseOpcion = `flex min-h-11 w-full items-center gap-2.5 rounded-inner px-2 text-left text-sm hover:bg-surface-hover ${claseFocoInterno}`;

function iniciales(nombre: string): string {
  return nombre
    .split(/\s+/)
    .slice(0, 2)
    .map((palabra) => palabra.charAt(0).toUpperCase())
    .join("");
}

function BloqueModo() {
  // Se monta cada vez que se abre el menú: lee el modo vigente aunque se haya cambiado en Configuración.
  const { tema, cambiarTema } = useApariencia();
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-label font-bold uppercase text-text-2">Modo</span>
      <SelectorModo onCambiar={cambiarTema} tema={tema} />
    </div>
  );
}

function BloqueColor() {
  const { preferencias, cambiar } = usePreferenciasUi();
  return (
    <div className="flex flex-col gap-1.5">
      <span className="text-label font-bold uppercase text-text-2">Color</span>
      <SelectorColor color={preferencias.color} onCambiar={(color) => cambiar({ color })} />
    </div>
  );
}

/**
 * Menú del nombre, abajo en la barra: correo, Configuración, administración, modo, color, ayuda y sesión.
 * @author Daniel Tovar
 * @since 2026-12-24
 * @modified Daniel Tovar 2026-12-24 Selector de color completo en lugar de la muestra fija.
 */
export function MenuUsuario({
  usuario,
  mini,
  botonRef,
  administracion,
  onNavegar,
  onAbrirConfiguracion,
  onCerrarSesion,
}: MenuUsuarioProps) {
  const nombre = usuario.nombre ?? usuario.username;
  const abriendoDialogo = useRef(false);
  const cerrar = useRef<HTMLButtonElement>(null);

  return (
    <Popover.Root>
      <Popover.Trigger asChild>
        <button
          aria-label={`Menú de ${nombre}`}
          className={`flex min-h-11 w-full items-center gap-2.5 rounded-inner bg-surface-hover p-1.5 text-left ${mini ? "justify-center" : ""} ${claseFocoInterno}`}
          ref={botonRef}
          type="button"
        >
          {/* Las iniciales son adorno: van por CSS para no formar parte del texto del botón. */}
          <span
            aria-hidden="true"
            className="flex size-8 shrink-0 items-center justify-center rounded-pill bg-accent text-xs font-bold text-accent-ink before:content-[attr(data-iniciales)]"
            data-iniciales={iniciales(nombre)}
          />
          {!mini && (
            <>
              <span className="min-w-0 flex-1 truncate text-sm font-semibold">{nombre}</span>
              <ChevronUp aria-hidden="true" className="size-4 shrink-0" />
            </>
          )}
        </button>
      </Popover.Trigger>
      {/* Sin Portal: así el foco y el puntero no "salen" de la barra cuando está asomada. */}
      <Popover.Content
        align="start"
        aria-label="Menú de usuario"
        className="z-50 flex w-59 max-h-(--radix-popover-content-available-height) flex-col gap-1 overflow-y-auto rounded-card border border-border bg-surface p-2 text-text shadow-pop"
        collisionPadding={8}
        onCloseAutoFocus={(evento) => {
          if (abriendoDialogo.current) {
            evento.preventDefault();
            abriendoDialogo.current = false;
          }
        }}
        side={mini ? "right" : "top"}
        sideOffset={6}
      >
        {usuario.correo && <p className="m-0 truncate px-2 py-1 text-xs text-text-2">{usuario.correo}</p>}
        <button
          className={`${claseOpcion} font-bold`}
          onClick={() => {
            abriendoDialogo.current = true;
            cerrar.current?.click();
            onAbrirConfiguracion();
          }}
          type="button"
        >
          <Settings aria-hidden="true" className="size-4" />
          Configuración
        </button>
        {administracion.map((destino) => (
          <Popover.Close asChild key={destino.ruta}>
            <Link className={claseOpcion} onClick={onNavegar} to={destino.ruta}>
              <destino.icono aria-hidden="true" className="size-4" />
              {destino.etiqueta}
            </Link>
          </Popover.Close>
        ))}
        <div className="flex flex-col gap-3 rounded-inner bg-surface-hover p-2">
          <BloqueModo />
          <BloqueColor />
        </div>
        <details className="text-sm">
          <summary className={`${claseOpcion} cursor-pointer`}>
            <CircleHelp aria-hidden="true" className="size-4" />
            Ayuda
          </summary>
          <p className="m-0 px-2 pb-2 text-xs text-text-2">
            Pregúntale a Lara en el chat. Con ⌘K o Ctrl+K buscas una sección.
          </p>
        </details>
        <button className={claseOpcion} onClick={onCerrarSesion} type="button">
          <LogOut aria-hidden="true" className="size-4" />
          Cerrar sesión
        </button>
        <Popover.Close aria-hidden="true" className="hidden" ref={cerrar} tabIndex={-1} />
      </Popover.Content>
    </Popover.Root>
  );
}
