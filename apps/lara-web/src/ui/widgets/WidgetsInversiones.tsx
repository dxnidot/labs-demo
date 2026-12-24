import { useEffect, useState } from "react";
import { Link } from "react-router";
import { totalInversiones, type ResumenInversiones } from "../../domain/Inversiones";
import { adaptadores } from "../../infrastructure/composition";
import { Card } from "../components/Card";
import { Esqueleto } from "../components/Esqueleto";
import { claseFoco } from "../components/foco";
import { formatoMoneda } from "../finanzasFormato";

/** undefined mientras carga; null si no hay portafolio. */
export type EstadoInversiones = ResumenInversiones | null | undefined;

/**
 * Carga el resumen de inversiones una vez para los tres widgets.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useInversiones(): EstadoInversiones {
  const [resumen, setResumen] = useState<EstadoInversiones>(undefined);
  useEffect(() => {
    let activo = true;
    adaptadores.inversiones
      .obtenerResumen()
      .catch(() => null)
      .then((recibido) => {
        if (activo) {
          setResumen(recibido);
        }
      });
    return () => {
      activo = false;
    };
  }, []);
  return resumen;
}

const claseEnlace = `inline-flex min-h-11 items-center self-start text-compact text-accent-text underline ${claseFoco}`;

interface WidgetProps {
  inversiones: EstadoInversiones;
}

interface CuentaProps extends WidgetProps {
  titulo: string;
  ruta: string;
  valor: (resumen: ResumenInversiones) => string;
}

function Cifra({ titulo, inversiones, valor }: Omit<CuentaProps, "ruta">) {
  return (
    <>
      <h2 className="m-0 text-base font-semibold">{titulo}</h2>
      {inversiones === undefined && <Esqueleto className="h-8 w-2/3" />}
      {inversiones === null && <p className="m-0 text-sm text-muted-foreground">Aún no hay portafolio.</p>}
      {inversiones && <span className="num text-title font-semibold tracking-tight">{valor(inversiones)}</span>}
    </>
  );
}

function Cuenta({ ruta, ...cifra }: CuentaProps) {
  return (
    <Card>
      <Cifra {...cifra} />
      <Link className={claseEnlace} to={ruta}>
        Ver cuenta
      </Link>
    </Card>
  );
}

/**
 * Widget de la cuenta MX, en pesos.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function TradingMx({ inversiones }: WidgetProps) {
  return (
    <Cuenta
      inversiones={inversiones}
      ruta="/finanzas/inversiones/mx"
      titulo="Trading MX"
      valor={(resumen) => formatoMoneda.MXN.format(resumen.mxn)}
    />
  );
}

/**
 * Widget de la cuenta USA, en dólares.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function TradingUsa({ inversiones }: WidgetProps) {
  return (
    <Cuenta
      inversiones={inversiones}
      ruta="/finanzas/inversiones/usa"
      titulo="Trading USA"
      valor={(resumen) => formatoMoneda.USD.format(resumen.usd)}
    />
  );
}

/**
 * Widget Total: ambas cuentas en pesos, su equivalente en dólares y el tipo de cambio usado.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function TotalInversiones({ inversiones }: WidgetProps) {
  return (
    <Card>
      <Cifra
        inversiones={inversiones}
        titulo="Total"
        valor={(resumen) => formatoMoneda.MXN.format(totalInversiones(resumen).pesos)}
      />
      {inversiones && (
        <>
          <span className="num text-sm text-text-2">
            Equivale a {formatoMoneda.USD.format(totalInversiones(inversiones).dolares)}
          </span>
          <span className="num text-xs text-faint">
            a {inversiones.tipoCambio.toFixed(2)} por dólar{inversiones.tipoCambioDeEjemplo ? ", de ejemplo" : ""}
          </span>
        </>
      )}
    </Card>
  );
}
