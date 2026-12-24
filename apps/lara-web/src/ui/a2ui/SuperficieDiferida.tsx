import { lazy, Suspense } from "react";
import { AvisoCarga } from "../components/Esqueleto";

const SuperficieAgente = lazy(() =>
  import("./SuperficieAgente").then((m) => ({ default: m.SuperficieAgente })),
);

/**
 * Carga el renderizador A2UI solo cuando una conversación trae una superficie.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function SuperficieDiferida({
  mensajes,
  onEnviar,
}: {
  mensajes: unknown[];
  onEnviar?: (texto: string) => void;
}) {
  return (
    <Suspense fallback={<AvisoCarga texto="Cargando contenido…" />}>
      <SuperficieAgente mensajes={mensajes} onEnviar={onEnviar} />
    </Suspense>
  );
}
