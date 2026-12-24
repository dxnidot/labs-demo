import { useState } from "react";
import { CalendarCheck } from "lucide-react";
import { mensualidadesRestantes, type PagoAMeses } from "../../domain/PagoAMeses";
import { catalogoCalendario } from "../../domain/Widgets";
import { Card } from "../components/Card";
import { AvisoCarga, EsqueletoTabla } from "../components/Esqueleto";
import { EstadoError } from "../components/EstadoError";
import { claseFoco } from "../components/foco";
import { PageLayout } from "../components/PageLayout";
import { SelectorPeriodo } from "../components/SelectorPeriodo";
import { fechaCorta, fechaLocalActual, formatoMoneda, periodoActual } from "../finanzasFormato";
import { usePreferenciasUi } from "../usePreferenciasUi";
import { CuadriculaWidgets } from "../widgets/CuadriculaWidgets";
import { CalendarioMes } from "./CalendarioMes";
import { clasesTipo, entradaDeEvento, entradasAMeses, nombresTipo, proximas, simbolos, type Entrada } from "./eventos";
import { InsigniaTarjeta, insigniasDe, type Insignia } from "./insignias";
import { diasProximos, useCalendario, type DatosCalendario } from "./useCalendario";

function BotonGoogle() {
  // Solo diseño: no se conecta con ningún servicio.
  const [activo, setActivo] = useState(false);
  return (
    <button
      aria-pressed={activo}
      className={`flex min-h-11 items-center gap-2 rounded-pill border border-border bg-glass px-3.5 text-sm font-semibold hover:bg-surface-hover ${claseFoco}`}
      onClick={() => setActivo((actual) => !actual)}
      title="Sincronizar cortes y pagos con Google Calendar (solo diseño)"
      type="button"
    >
      <CalendarCheck aria-hidden="true" className="size-4 text-accent-text" strokeWidth={1.9} />
      Google Calendar
      <span className="text-xs font-medium text-text-2">{activo ? "Activado" : "Desactivado"} · solo diseño</span>
    </button>
  );
}

function Proximos({ entradas, insignias }: { entradas: Entrada[]; insignias: Map<string, Insignia> }) {
  return (
    <Card aria-labelledby="proximos-titulo">
      <h2 className="m-0 text-base font-semibold" id="proximos-titulo">
        Próximos
      </h2>
      {entradas.length === 0 && (
        <p className="m-0 text-sm text-muted-foreground">No hay cortes ni pagos en los próximos {diasProximos} días.</p>
      )}
      <ul className="m-0 flex list-none flex-col gap-1.5 p-0">
        {entradas.map((entrada) => (
          <li
            className="flex min-w-0 items-center justify-between gap-2 rounded-pill bg-surface-hover px-3 py-1.5 text-sm"
            key={`${entrada.fecha}-${entrada.tipo}-${entrada.texto}`}
          >
            <span className="flex min-w-0 items-center gap-1.5">
              <span className={`flex shrink-0 items-center gap-1 rounded-sm px-1 text-xs font-semibold ${clasesTipo[entrada.tipo]}`}>
                <InsigniaTarjeta insignia={insignias.get(entrada.tarjeta)} invertida={entrada.tipo === "pago"} />
                {simbolos[entrada.tipo]}
                {entrada.tipo === "sin-interes" || entrada.tipo === "con-interes" ? "Meses" : nombresTipo[entrada.tipo]}
              </span>
              <span className="truncate">{entrada.texto}</span>
            </span>
            <span className="num shrink-0 font-bold">{fechaCorta(entrada.fecha)}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function CompraAMeses({ pago, insignia }: { pago: PagoAMeses; insignia?: Insignia }) {
  const restantes = mensualidadesRestantes(pago);
  return (
    <li className="flex flex-col gap-1.5 rounded-inner bg-surface-hover p-2.5 text-sm">
      <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <strong>
          {pago.conInteres ? "▲" : "◆"} {pago.concepto} · {pago.numero}/{pago.plazo}{" "}
          {pago.conInteres ? "con interés" : "sin intereses"}
        </strong>
        <span className="flex items-center gap-1 text-text-2">
          <InsigniaTarjeta insignia={insignia} />
          <span aria-hidden="true">{insignia?.nombre}</span>
        </span>
      </span>
      <span aria-hidden="true" className="h-1.5 rounded-pill bg-surface-active">
        <span
          className={`block h-full rounded-pill ${pago.conInteres ? "bg-chart-3" : "bg-accent-2"}`}
          style={{ width: `${(pago.numero / pago.plazo) * 100}%` }}
        />
      </span>
      <span className="text-text-2">
        {formatoMoneda.MXN.format(pago.mensualidad)} al mes · faltan {restantes} ·{" "}
        {pago.conInteres ? "incluye intereses" : `total restante ${formatoMoneda.MXN.format(restantes * pago.mensualidad)}`}
      </span>
    </li>
  );
}

function ComprasAMeses({ pagos, insignias, datos }: { pagos: PagoAMeses[] | null; insignias: Map<string, Insignia>; datos: DatosCalendario }) {
  const alias = (tarjetaId: string) => datos.tarjetas.find((tarjeta) => tarjeta.id === tarjetaId)?.alias ?? "";
  return (
    <Card aria-labelledby="meses-titulo">
      <h2 className="m-0 text-base font-semibold" id="meses-titulo">
        Pagos a meses
      </h2>
      {pagos === null && <p className="m-0 text-sm text-muted-foreground">Las compras a meses aún no están disponibles.</p>}
      {pagos?.length === 0 && <p className="m-0 text-sm text-muted-foreground">No hay compras a meses vigentes.</p>}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {pagos?.map((pago) => <CompraAMeses insignia={insignias.get(alias(pago.tarjetaId))} key={pago.id} pago={pago} />)}
      </ul>
    </Card>
  );
}

/**
 * Pantalla Calendario de la maqueta: el mes con cortes, pagos y compras a meses, lo que viene y el avance
 * de cada compra, en tarjetas reordenables.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function CalendarioPage() {
  const [periodo, setPeriodo] = useState(periodoActual);
  const hoy = fechaLocalActual();
  const { datos, error, reintentar } = useCalendario(periodo, hoy);
  const { preferencias, cambiar } = usePreferenciasUi();

  function contenido(cargados: DatosCalendario) {
    const insignias = insigniasDe(cargados.tarjetas);
    const pagos = cargados.pagos ?? [];
    const entradas = [...cargados.delMes.map(entradaDeEvento), ...entradasAMeses(periodo, pagos, cargados.tarjetas)];
    const siguientes = proximas(
      [
        ...cargados.siguientes.map(entradaDeEvento),
        ...entradasAMeses(hoy.slice(0, 7), pagos, cargados.tarjetas),
      ],
      hoy,
      diasProximos,
    );
    return {
      "cal-mes": (
        <Card aria-label="Calendario del mes">
          <CalendarioMes entradas={entradas} hoy={hoy} insignias={insignias} periodo={periodo} />
        </Card>
      ),
      "cal-proximos": <Proximos entradas={siguientes} insignias={insignias} />,
      "cal-meses": <ComprasAMeses datos={cargados} insignias={insignias} pagos={cargados.pagos} />,
    };
  }

  return (
    <PageLayout
      acciones={
        <div className="flex flex-wrap items-center gap-2">
          <SelectorPeriodo onCambiar={setPeriodo} periodo={periodo} />
          <BotonGoogle />
        </div>
      }
      anchoColumna
      subtitulo="Cortes, pagos y pagos a meses, por tarjeta."
      titulo="Calendario"
    >
      {error && <EstadoError mensaje={error} onReintentar={reintentar} />}
      {!error && !datos && (
        <>
          <AvisoCarga texto="Cargando calendario…" />
          <EsqueletoTabla />
        </>
      )}
      {!error && datos && (
        <CuadriculaWidgets
          catalogo={catalogoCalendario}
          contenido={contenido(datos)}
          etiqueta="Widgets del Calendario"
          onCambiarOrden={(widgetsCalendario) => cambiar({ widgetsCalendario })}
          orden={preferencias.widgetsCalendario}
        />
      )}
    </PageLayout>
  );
}
