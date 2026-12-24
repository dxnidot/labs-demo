import { A2uiSurface } from "@a2ui/react";
import type { ActionPayload } from "@a2ui/web_core";
import { useEffect, useMemo, useRef } from "react";
import { crearSuperficies } from "./superficies";

interface SuperficieAgenteProps {
  mensajes: unknown[];
  onAccion?: (accion: ActionPayload) => void;
}

/**
 * Pinta un bloque A2UI del agente; si no cumple el catálogo, lo dice en vez de pintarlo a medias.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function SuperficieAgente({ mensajes, onAccion }: SuperficieAgenteProps) {
  const alActuar = useRef(onAccion);
  useEffect(() => {
    alActuar.current = onAccion;
  });
  const superficies = useMemo(
    () => crearSuperficies(mensajes, (accion) => alActuar.current?.(accion)),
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
