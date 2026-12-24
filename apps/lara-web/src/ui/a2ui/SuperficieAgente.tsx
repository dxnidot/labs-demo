import { A2uiSurface } from "@a2ui/react";
import { useEffect, useMemo, useRef } from "react";
import { mensajeDeAccion } from "./acciones";
import { crearSuperficies } from "./superficies";

interface SuperficieAgenteProps {
  mensajes: unknown[];
  /** Recibe el texto que un botón pide enviar al chat. */
  onEnviar?: (texto: string) => void;
}

/**
 * Pinta un bloque A2UI del agente; si no cumple el catálogo, lo dice en vez de pintarlo a medias.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function SuperficieAgente({ mensajes, onEnviar }: SuperficieAgenteProps) {
  const alEnviar = useRef(onEnviar);
  useEffect(() => {
    alEnviar.current = onEnviar;
  });
  const superficies = useMemo(
    () =>
      crearSuperficies(mensajes, (accion) => {
        const texto = mensajeDeAccion(accion);
        if (texto) {
          alEnviar.current?.(texto);
        }
      }),
    [mensajes],
  );

  if (!superficies) {
    return <p className="m-0 text-sm text-muted-foreground">No se pudo mostrar este contenido del agente.</p>;
  }
  return (
    <div className="flex min-w-0 flex-col gap-3">
      {superficies.map((superficie) => (
        <A2uiSurface key={superficie.id} surface={superficie} />
      ))}
    </div>
  );
}
