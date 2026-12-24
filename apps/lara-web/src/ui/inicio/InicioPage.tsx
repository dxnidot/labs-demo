import { catalogoInicio } from "../../domain/Widgets";
import { AvisoCarga, EsqueletoTabla } from "../components/Esqueleto";
import { EstadoError } from "../components/EstadoError";
import { EstadoVacio } from "../components/EstadoVacio";
import { PageLayout } from "../components/PageLayout";
import { fechaLocalActual } from "../finanzasFormato";
import { usePreferenciasUi } from "../usePreferenciasUi";
import { CuadriculaWidgets } from "../widgets/CuadriculaWidgets";
import { AccionesRapidas, CalendarioSemana, GastoCategorias, Patrimonio, Presupuesto, TusTarjetas } from "./TarjetasInicio";
import { useInicio } from "./useInicio";

interface InicioPageProps {
  nombre: string;
  puedeVerFinanzas: boolean;
}

/**
 * Pantalla Inicio de la maqueta: saludo y tarjetas reordenables.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function InicioPage({ nombre, puedeVerFinanzas }: InicioPageProps) {
  const hoy = fechaLocalActual();
  const { datos, error, reintentar } = useInicio(puedeVerFinanzas, hoy);
  const { preferencias, cambiar } = usePreferenciasUi();

  return (
    <PageLayout anchoColumna subtitulo="Arrastra las tarjetas para acomodarlas." titulo={`Hola, ${nombre}`}>
      {!puedeVerFinanzas && <EstadoVacio mensaje="Tu cuenta no tiene tarjetas de finanzas que mostrar." />}
      {error && <EstadoError mensaje={error} onReintentar={reintentar} />}
      {puedeVerFinanzas && !error && !datos && (
        <>
          <AvisoCarga texto="Cargando inicio…" />
          <EsqueletoTabla />
        </>
      )}
      {!error && datos && (
        <CuadriculaWidgets
          catalogo={catalogoInicio}
          contenido={{
            "ini-patrimonio": <Patrimonio indicadores={datos.indicadores} />,
            "ini-presupuesto": <Presupuesto indicadores={datos.indicadores} />,
            "ini-tarjetas": <TusTarjetas indicadores={datos.indicadores} tarjetas={datos.tarjetas} />,
            "ini-calendario": <CalendarioSemana eventos={datos.semana} hoy={hoy} />,
            "ini-categorias": <GastoCategorias categorias={datos.categorias} />,
            "ini-acciones": <AccionesRapidas />,
          }}
          etiqueta="Tarjetas de Inicio"
          onCambiarOrden={(widgetsInicio) => cambiar({ widgetsInicio })}
          orden={preferencias.widgetsInicio}
        />
      )}
    </PageLayout>
  );
}
