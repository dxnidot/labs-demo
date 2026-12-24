import { EstadoVacio } from "./components/EstadoVacio";
import { PageLayout } from "./components/PageLayout";

/**
 * Marcador de posición de una sección del menú que aún no se construye.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function SeccionPendientePage({ titulo }: { titulo: string }) {
  return (
    <PageLayout titulo={titulo}>
      <EstadoVacio mensaje="Esta sección todavía no está construida." />
    </PageLayout>
  );
}
