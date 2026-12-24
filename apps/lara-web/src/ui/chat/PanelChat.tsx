import type { KeyboardEvent, ReactNode, Ref } from "react";
import { Maximize2, Minimize2, Minus } from "lucide-react";
import type { PosicionChat, PreferenciasChat } from "../../domain/PreferenciasUi";
import { claseFoco } from "../components/foco";
import { LaraLogo } from "../components/LaraLogo";
import { Separador } from "./Separador";
import { useArrastrePanel } from "./useArrastrePanel";

export type ModoChat = "completo" | PosicionChat | "oculto";

interface PanelChatProps {
  modo: ModoChat;
  preferencias: PreferenciasChat;
  /** Falso bajo 1000px: el panel va abajo y no se puede mover. */
  movible: boolean;
  tituloRef?: Ref<HTMLButtonElement>;
  onCambiar: (cambios: Partial<PreferenciasChat>) => void;
  onPantallaCompleta: () => void;
  onSalirPantallaCompleta: () => void;
  onOcultar: () => void;
  children: ReactNode;
}

const claseVentana = `flex size-11 items-center justify-center rounded-pill text-text-2 hover:bg-surface-hover ${claseFoco}`;

const clasesModo: Record<ModoChat, string> = {
  completo: "m-3 min-h-0 flex-1 max-shell:m-0 max-shell:rounded-none max-shell:border-0",
  derecha: "my-3 mr-3 min-h-0 min-w-0",
  abajo: "mx-3 mb-3 mt-1 min-h-0 shrink-0",
  oculto: "",
};

function Zonas({ activa }: { activa: PosicionChat | null }) {
  const clase = (zona: PosicionChat) =>
    `absolute flex items-center justify-center rounded-card border-2 border-dashed border-accent-text text-sm font-bold ${activa === zona ? "bg-accent/25 opacity-100" : "bg-accent/10 opacity-50"}`;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50">
      <div className={`inset-y-3 right-3 w-1/3 ${clase("derecha")}`}>Soltar a la derecha</div>
      <div className={`inset-x-3 bottom-3 h-1/3 ${clase("abajo")}`}>Soltar abajo</div>
    </div>
  );
}

/**
 * Panel de chat de la maqueta: a la derecha, abajo o a pantalla completa. Se mueve desde el título
 * (arrastrando o con las flechas) y se redimensiona por el borde. Oculto sigue montado, para no cortar
 * una respuesta en curso.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function PanelChat({
  modo,
  preferencias,
  movible,
  tituloRef,
  onCambiar,
  onPantallaCompleta,
  onSalirPantallaCompleta,
  onOcultar,
  children,
}: PanelChatProps) {
  const acoplado = modo === "derecha" || modo === "abajo";
  const puedeMoverse = acoplado && movible;
  const arrastre = useArrastrePanel((posicion) => onCambiar({ posicion }));
  const completo = modo === "completo";

  function moverConFlechas(evento: KeyboardEvent) {
    const destinos: Record<string, PosicionChat> = { ArrowRight: "derecha", ArrowDown: "abajo" };
    const posicion = destinos[evento.key];
    if (posicion) {
      evento.preventDefault();
      onCambiar({ posicion });
    }
  }

  return (
    <section
      aria-label="Chat con Lara"
      className={`relative flex flex-col rounded-card border border-border bg-glass ${clasesModo[modo]}`}
      hidden={modo === "oculto"}
      style={
        acoplado
          ? modo === "derecha"
            ? { width: preferencias.ancho }
            : { height: preferencias.alto }
          : undefined
      }
    >
      {acoplado && (
        <Separador
          onCambiar={(valor) => onCambiar(modo === "derecha" ? { ancho: valor } : { alto: valor })}
          posicion={modo}
          valor={modo === "derecha" ? preferencias.ancho : preferencias.alto}
        />
      )}
      <header className="flex shrink-0 items-center gap-2 px-2 pt-1">
        {puedeMoverse ? (
          <button
            {...arrastre.propiedades}
            aria-label="Mover el chat: arrástralo o usa las flechas derecha y abajo"
            className={`flex min-h-11 cursor-grab touch-none select-none items-center gap-2 rounded-pill px-2 text-heading font-extrabold active:cursor-grabbing ${claseFoco}`}
            onKeyDown={moverConFlechas}
            ref={tituloRef}
            type="button"
          >
            <LaraLogo tamano={20} />
            Lara
          </button>
        ) : (
          <p className="m-0 flex min-h-11 items-center gap-2 px-2 text-heading font-extrabold">
            <LaraLogo tamano={20} />
            Lara
          </p>
        )}
        <div aria-label="Ventana del chat" className="ml-auto flex gap-0.5 rounded-pill border border-border" role="group">
          <button
            aria-label={completo ? "Salir de pantalla completa" : "Pantalla completa"}
            className={claseVentana}
            onClick={completo ? onSalirPantallaCompleta : onPantallaCompleta}
            title={completo ? "Salir de pantalla completa" : "Pantalla completa"}
            type="button"
          >
            {completo ? (
              <Minimize2 aria-hidden="true" className="size-4" strokeWidth={1.9} />
            ) : (
              <Maximize2 aria-hidden="true" className="size-4" strokeWidth={1.9} />
            )}
          </button>
          <button aria-label="Ocultar chat" className={claseVentana} onClick={onOcultar} title="Ocultar chat" type="button">
            <Minus aria-hidden="true" className="size-4" strokeWidth={1.9} />
          </button>
        </div>
      </header>
      <div className="flex min-h-0 flex-1 flex-col">{children}</div>
      {arrastre.arrastrando && <Zonas activa={arrastre.zona} />}
    </section>
  );
}
