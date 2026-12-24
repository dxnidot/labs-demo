import type { ReactNode } from "react";
import { ChartColumn, FileText, TrendingUp, Upload } from "lucide-react";
import { Link } from "react-router";
import type { Indicadores } from "../../domain/Indicadores";
import type { ResumenCategoriaFinanciera } from "../../domain/MovimientoFinanciero";
import type { Tarjeta } from "../../domain/Tarjeta";
import type { EventoCalendario } from "../../domain/EventoCalendario";
import { insigniasDe, InsigniaTarjeta } from "../calendario/insignias";
import { Card } from "../components/Card";
import { claseFoco, claseFocoInterno } from "../components/foco";
import { enmascarar, etiquetaPeriodo, fechaCorta, formatoMoneda } from "../finanzasFormato";

const claseEnlace = `inline-flex min-h-11 items-center text-compact font-bold text-accent-text ${claseFoco}`;

function Titulo({ children, extra }: { children: string; extra?: ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <h2 className="m-0 text-base font-semibold">{children}</h2>
      {extra}
    </div>
  );
}

function Pendiente({ que }: { que: string }) {
  return <p className="m-0 text-sm text-muted-foreground">{que} aún no está disponible.</p>;
}

export function Patrimonio({ indicadores }: { indicadores: Indicadores | null }) {
  const datos = indicadores?.patrimonio;
  const maximo = Math.max(1, ...(datos?.historial ?? []));
  const minimo = Math.min(maximo, ...(datos?.historial ?? []));
  const puntos = datos?.historial
    .map((valor, i) => `${(i / Math.max(1, datos.historial.length - 1)) * 108 + 1},${40 - ((valor - minimo) / Math.max(1, maximo - minimo)) * 36}`)
    .join(" ");
  return (
    <Card>
      <Titulo>Patrimonio disponible</Titulo>
      {!datos && <Pendiente que="El patrimonio" />}
      {datos && (
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="flex flex-col gap-2">
            <span className="num text-title font-extrabold">{formatoMoneda.MXN.format(datos.disponible)}</span>
            <span className="text-xs text-text-2">
              <span className="num mr-1.5 rounded-pill bg-accent/20 px-2.5 py-0.5 font-bold text-text">
                {datos.variacionPct > 0 ? "+" : ""}
                {datos.variacionPct} %
              </span>
              vs. mes anterior
            </span>
          </div>
          <svg aria-hidden="true" className="h-11 w-28 text-accent-text" viewBox="0 0 110 44">
            <polyline fill="none" points={puntos} stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" />
          </svg>
        </div>
      )}
    </Card>
  );
}

export function Presupuesto({ indicadores }: { indicadores: Indicadores | null }) {
  const datos = indicadores?.presupuesto;
  const usado = datos ? (datos.gastado / datos.limite) * 100 : 0;
  return (
    <Card>
      <Titulo
        extra={datos && <span className="num rounded-pill bg-accent/20 px-2.5 py-0.5 text-xs font-bold">{usado.toFixed(1)} %</span>}
      >
        Presupuesto mensual
      </Titulo>
      {!datos && <Pendiente que="El presupuesto" />}
      {datos && (
        <>
          <p className="m-0">
            <span className="num text-title font-extrabold">{formatoMoneda.MXN.format(datos.gastado)}</span>{" "}
            <span className="num text-text-2">/ {formatoMoneda.MXN.format(datos.limite)}</span>
          </p>
          <span aria-hidden="true" className="h-2 rounded-pill bg-surface-active">
            <span className="block h-full rounded-pill bg-chart-1" style={{ width: `${Math.min(100, usado)}%` }} />
          </span>
        </>
      )}
    </Card>
  );
}

export function TusTarjetas({ tarjetas, indicadores }: { tarjetas: Tarjeta[]; indicadores: Indicadores | null }) {
  const insignias = insigniasDe(tarjetas);
  const activas = tarjetas.filter((tarjeta) => tarjeta.activa);
  return (
    <Card>
      <Titulo
        extra={
          <Link className={claseEnlace} to="/finanzas/tarjetas">
            Ver todas →
          </Link>
        }
      >
        Tus tarjetas
      </Titulo>
      {activas.length === 0 && <p className="m-0 text-sm text-muted-foreground">No hay tarjetas activas.</p>}
      <ul className="m-0 flex list-none gap-2 overflow-x-auto p-0" tabIndex={0} aria-label="Tarjetas activas">
        {activas.map((tarjeta, i) => {
          const saldo = indicadores?.saldos[tarjeta.id];
          return (
            <li
              className={`flex min-w-40 flex-1 flex-col gap-1 rounded-inner p-2.5 ${i % 2 === 0 ? "bg-highlight text-highlight-ink" : "border border-border-control bg-surface-active"}`}
              key={tarjeta.id}
            >
              <span className="flex items-center gap-1.5 text-xs">
                <InsigniaTarjeta insignia={insignias.get(tarjeta.alias)} invertida={i % 2 === 0} />
                <span className="truncate">
                  {tarjeta.alias} {enmascarar(tarjeta.ultimos4)}
                </span>
              </span>
              <span className="num text-heading font-bold">{saldo === undefined ? "Saldo no disponible" : formatoMoneda.MXN.format(saldo)}</span>
              <span className="text-xs">
                Corte día {tarjeta.diaCorte} · Pago día {tarjeta.diaPago}
              </span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

/** Días de la semana (lunes a domingo) que contiene la fecha. */
function semanaDe(hoy: string): string[] {
  const dia = new Date(`${hoy}T00:00:00.000Z`);
  const lunes = dia.getTime() - ((dia.getUTCDay() + 6) % 7) * 86_400_000;
  return Array.from({ length: 7 }, (_, i) => new Date(lunes + i * 86_400_000).toISOString().slice(0, 10));
}

export function CalendarioSemana({ hoy, eventos }: { hoy: string; eventos: EventoCalendario[] }) {
  const siguiente = [...eventos].sort((a, b) => a.fecha.localeCompare(b.fecha))[0];
  return (
    <Card>
      <Titulo
        extra={
          <Link className={claseEnlace} to="/calendario">
            {etiquetaPeriodo(hoy.slice(0, 7))} →
          </Link>
        }
      >
        Calendario
      </Titulo>
      <ul aria-label="Esta semana" className="m-0 flex list-none justify-between gap-1 p-0">
        {semanaDe(hoy).map((fecha, i) => (
          <li aria-current={fecha === hoy ? "date" : undefined} className="group flex flex-col items-center gap-0.5 text-label text-text-2" key={fecha}>
            <span aria-hidden="true">{"LMXJVSD".charAt(i)}</span>
            <span className="num flex size-7 items-center justify-center rounded-pill text-xs text-text group-aria-[current=date]:bg-accent group-aria-[current=date]:font-bold group-aria-[current=date]:text-accent-ink">
              {Number(fecha.slice(8))}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 flex justify-between gap-2 rounded-pill bg-surface-hover px-3 py-1.5 text-sm">
        {siguiente ? (
          <>
            <span className="truncate">
              {siguiente.tipo === "PAGO" ? "Pago" : "Corte"} de {siguiente.alias}
            </span>
            <strong className="num shrink-0">{fechaCorta(siguiente.fecha)}</strong>
          </>
        ) : (
          "Sin cortes ni pagos en 7 días."
        )}
      </p>
    </Card>
  );
}

const enPesosEnteros = new Intl.NumberFormat("es-MX", { style: "currency", currency: "MXN", maximumFractionDigits: 0 });
const trazos = ["stroke-chart-1", "stroke-chart-2", "stroke-chart-3", "stroke-chart-4", "stroke-chart-5"];
const rellenos = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-4", "bg-chart-5"];
const radio = 38;
const perimetro = 2 * Math.PI * radio;

export function GastoCategorias({ categorias }: { categorias: ResumenCategoriaFinanciera[] }) {
  const gastos = categorias.filter((fila) => fila.tipo === "GASTO" && fila.moneda === "MXN").sort((a, b) => b.total - a.total);
  const total = gastos.reduce((suma, fila) => suma + fila.total, 0);
  let acumulado = 0;
  return (
    <Card>
      <Titulo extra={<span className="text-xs text-text-2">Este mes</span>}>Gasto por categoría</Titulo>
      {total === 0 && <p className="m-0 text-sm text-muted-foreground">No hay gastos en pesos este mes.</p>}
      {total > 0 && (
        <div className="flex flex-wrap items-center gap-3.5">
          <div className="relative size-28 shrink-0">
            <svg aria-hidden="true" className="size-full -rotate-90" viewBox="0 0 100 100">
              {gastos.map((fila, i) => {
                const tramo = (fila.total / total) * perimetro;
                const desde = acumulado;
                acumulado += tramo;
                return (
                  <circle
                    className={trazos[i % trazos.length]}
                    cx="50"
                    cy="50"
                    fill="none"
                    key={fila.categoria}
                    r={radio}
                    strokeDasharray={`${Math.max(0, tramo - 1.5)} ${perimetro}`}
                    strokeDashoffset={-desde}
                    strokeWidth="14"
                  />
                );
              })}
            </svg>
            <p className="absolute inset-0 m-0 flex flex-col items-center justify-center">
              <strong className="num text-xs">{enPesosEnteros.format(total)}</strong>
              <span className="text-label tracking-normal text-text-2">Gastado</span>
            </p>
          </div>
          <ul aria-label="Gasto del mes por categoría" className="m-0 flex min-w-52 flex-1 list-none flex-col gap-0.5 p-0 text-xs">
            {gastos.map((fila, i) => (
              <li className="flex items-center gap-1.5" key={fila.categoria}>
                <span aria-hidden="true" className={`size-2.5 rounded-sm ${rellenos[i % rellenos.length]}`} />
                <span className="truncate">{fila.categoria}</span>
                <span className="num ml-auto whitespace-nowrap text-text-2">{Math.round((fila.total / total) * 100)} %</span>
                <span className="num min-w-16 whitespace-nowrap text-right font-bold">{formatoMoneda.MXN.format(fila.total)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Card>
  );
}

const claseAccion = `flex min-h-16 flex-col items-center justify-center gap-1 rounded-inner border border-border-strong bg-surface-hover p-2 text-center text-xs ${claseFocoInterno}`;

export function AccionesRapidas() {
  return (
    <Card>
      <Titulo>Acciones rápidas</Titulo>
      <div className="grid grid-cols-2 gap-1.5">
        <button className={`${claseAccion} opacity-60`} disabled type="button">
          <ChartColumn aria-hidden="true" className="size-4 text-accent-text" />
          Ajustar presupuesto · pronto
        </button>
        <Link className={`${claseAccion} hover:bg-surface-active`} to="/finanzas/resumen">
          <TrendingUp aria-hidden="true" className="size-4 text-accent-text" />
          Ver reportes
        </Link>
        <Link className={`${claseAccion} hover:bg-surface-active`} to="/finanzas/chat">
          <Upload aria-hidden="true" className="size-4 text-accent-text" />
          Importar movimientos
        </Link>
        <button className={`${claseAccion} opacity-60`} disabled type="button">
          <FileText aria-hidden="true" className="size-4 text-accent-text" />
          Crear documento · pronto
        </button>
      </div>
    </Card>
  );
}
