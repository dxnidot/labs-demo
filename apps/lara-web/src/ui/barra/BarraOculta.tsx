import { useEffect, useRef, useState, type ReactNode } from "react";
import { PanelLeft } from "lucide-react";
import { usarMocks } from "../../infrastructure/composition";
import { claseFoco } from "../components/foco";
import { IndicadorMock } from "../components/IndicadorMock";

interface BarraOcultaProps {
  /** Pone el foco en el botón al ocultar la barra, sin asomarla. */
  enfocar: boolean;
  onEnfocado: () => void;
  onFijar: () => void;
  children: ReactNode;
}

/**
 * Barra oculta: botón flotante que la fija; al pasar el mouse o recibir foco la asoma encima del
 * contenido, sin empujarlo. No atrapa el foco: al salir con Tab o con Escape se cierra.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function BarraOculta({ enfocar, onEnfocado, onFijar, children }: BarraOcultaProps) {
  const [asomada, setAsomada] = useState(false);
  const boton = useRef<HTMLButtonElement>(null);
  const sinAsomar = useRef(false);

  useEffect(() => {
    if (enfocar) {
      sinAsomar.current = true;
      boton.current?.focus();
      sinAsomar.current = false;
      onEnfocado();
    }
  }, [enfocar, onEnfocado]);

  return (
    <div
      className="absolute left-0 top-0 z-30"
      onBlur={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) {
          setAsomada(false);
        }
      }}
      onFocus={() => {
        if (!sinAsomar.current) {
          setAsomada(true);
        }
      }}
      onKeyDown={(evento) => {
        // Si lo consumió un menú abierto dentro de la barra, la barra se queda.
        if (evento.key === "Escape" && !evento.defaultPrevented) {
          boton.current?.focus();
          setAsomada(false);
        }
      }}
      onPointerEnter={() => setAsomada(true)}
      onPointerLeave={(evento) => {
        if (!evento.currentTarget.contains(document.activeElement)) {
          setAsomada(false);
        }
      }}
    >
      <div className="flex h-13 items-center gap-2 pl-2">
        <button
          aria-expanded={asomada}
          aria-label="Mostrar barra lateral"
          className={`flex size-11 items-center justify-center rounded-pill border border-border bg-surface ${claseFoco}`}
          onClick={onFijar}
          ref={boton}
          type="button"
        >
          <PanelLeft aria-hidden="true" className="size-4.5" strokeWidth={1.9} />
        </button>
        <IndicadorMock activo={usarMocks && !asomada} />
      </div>
      {asomada && (
        <aside
          aria-label="Barra lateral"
          className="fixed bottom-0 left-0 top-13 flex w-54 border-r border-border bg-surface shadow-pop"
          role="complementary"
        >
          {children}
        </aside>
      )}
    </div>
  );
}
