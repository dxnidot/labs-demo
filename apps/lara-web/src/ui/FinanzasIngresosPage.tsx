import { EstadoError } from "./components/EstadoError";
import { PageLayout } from "./components/PageLayout";
import { PestanasFinanzas } from "./PestanasFinanzas";
import { FinanzasCargando } from "./FinanzasCargando";
import { FinanzasEncabezadoAcciones } from "./FinanzasEncabezadoAcciones";
import { textoActualizado } from "./finanzasFormato";
import { FinanzasMovimientosTab } from "./FinanzasMovimientosTab";
import { useResumenFinanciero } from "./useResumenFinanciero";

/**
 * Pantalla "Ingresos" de Finanzas: tabla de ingresos del periodo en la moneda elegida.
 * Antes era la pestaña "Ingresos" de una sola página; ahora es su propia ruta del sidebar.
 * @author Daniel Tovar
 * @since 2026-10-11
 * @modified Daniel Tovar 2026-12-24 Pestañas de Finanzas: las pantallas ya no cuelgan de la barra.
 */
export function FinanzasIngresosPage() {
  const { cargando, datos, error, minutos, moneda, periodo, reintentar, setMoneda, setPeriodo } =
    useResumenFinanciero();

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
        <FinanzasMovimientosTab
          moneda={moneda}
          movimientos={datos.movimientos}
          periodo={periodo}
          tarjetas={datos.tarjetas}
          tipo="INGRESO"
        />
      )}
    </PageLayout>
  );
}
