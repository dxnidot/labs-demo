import { PageLayout } from "./components/PageLayout";
import { PestanasFinanzas } from "./PestanasFinanzas";
import { FinanzasInversionesTab, type CuentaId } from "./FinanzasInversionesTab";

interface FinanzasInversionesPageProps {
  cuenta: CuentaId;
}

/**
 * Pantalla "Inversiones" de Finanzas para una cuenta (MX o USA). Se llega por la pestaña Inversiones;
 * cada cuenta tiene su propia ruta (antes una sola pestaña con ?mercado=).
 * @author Daniel Tovar
 * @since 2026-10-11
 * @modified Daniel Tovar 2026-12-24 Pestañas de Finanzas: las pantallas ya no cuelgan de la barra.
 */
export function FinanzasInversionesPage({ cuenta }: FinanzasInversionesPageProps) {
  return (
    <PageLayout anchoColumna pestanas={<PestanasFinanzas />} titulo="Finanzas">
      <FinanzasInversionesTab cuenta={cuenta} />
    </PageLayout>
  );
}
