import { EstadoError } from "./components/EstadoError";
import { PageLayout } from "./components/PageLayout";
import { PestanasFinanzas } from "./PestanasFinanzas";
import { FinanzasCargando } from "./FinanzasCargando";
import { FinanzasEncabezadoAcciones } from "./FinanzasEncabezadoAcciones";
import { textoActualizado } from "./finanzasFormato";
import { FinanzasResumenTab } from "./FinanzasResumenTab";
import { usePreferenciasUi } from "./usePreferenciasUi";
import { useResumenFinanciero } from "./useResumenFinanciero";

/**
 * Pantalla "Resumen" de Finanzas: próximo pago, gastos por categoría y últimos movimientos.
 * Antes era la pestaña "Resumen" de una sola página; ahora es su propia ruta del sidebar.
 * @author Daniel Tovar
 * @since 2026-10-11
 * @modified Daniel Tovar 2026-10-11 FIN-17: ya no pasa "hoy" a FinanzasResumenTab (lo calcula el backend).
 * @modified Daniel Tovar 2026-12-24 Pestañas de Finanzas: las pantallas ya no cuelgan de la barra.
 */
export function FinanzasResumenPage() {
  const { cargando, datos, error, minutos, moneda, periodo, reintentar, setMoneda, setPeriodo } =
    useResumenFinanciero();
  const { preferencias, cambiar } = usePreferenciasUi();

  return (
    <PageLayout
      acciones={
        <FinanzasEncabezadoAcciones
          moneda={moneda}
          onCambiarMoneda={setMoneda}
          onCambiarPeriodo={setPeriodo}
          periodo={periodo}
        />
      }
      anchoColumna
      pestanas={<PestanasFinanzas />}
      subtitulo={textoActualizado(minutos)}
      titulo="Finanzas"
    >
      {cargando && <FinanzasCargando />}
      {!cargando && error && <EstadoError mensaje={error} onReintentar={reintentar} />}
      {datos && (
        <FinanzasResumenTab
          datos={datos}
          moneda={moneda}
          onCambiarOrden={(widgetsFinanzas) => cambiar({ widgetsFinanzas })}
          orden={preferencias.widgetsFinanzas}
          periodo={periodo}
        />
      )}
    </PageLayout>
  );
}
