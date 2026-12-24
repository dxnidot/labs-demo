import { diasDelPeriodo, etiquetaPeriodo, fechaLarga } from "../finanzasFormato";
import { clasesTipo, nombresTipo, simbolos, type Entrada, type TipoEntrada } from "./eventos";
import { InsigniaTarjeta, type Insignia } from "./insignias";

interface CalendarioMesProps {
  periodo: string;
  hoy: string;
  entradas: Entrada[];
  insignias: Map<string, Insignia>;
}

const diasSemana = ["lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo"];
const tipos = Object.keys(nombresTipo) as TipoEntrada[];

/** Semanas del periodo con lunes primero; null en los huecos. */
function semanasDe(periodo: string): Array<Array<string | null>> {
  const primero = (new Date(`${periodo}-01T00:00:00.000Z`).getUTCDay() + 6) % 7;
  const celdas: Array<string | null> = [
    ...Array<null>(primero).fill(null),
    ...Array.from({ length: diasDelPeriodo(periodo) }, (_, i) => `${periodo}-${String(i + 1).padStart(2, "0")}`),
  ];
  while (celdas.length % 7 !== 0) {
    celdas.push(null);
  }
  return Array.from({ length: celdas.length / 7 }, (_, fila) => celdas.slice(fila * 7, fila * 7 + 7));
}

/**
 * Mes de la maqueta con las marcas de cada día (corte, pago y compras a meses) e insignia por tarjeta.
 * En pantallas estrechas quedan la insignia y el símbolo; el texto se conserva para lectores de pantalla.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function CalendarioMes({ periodo, hoy, entradas, insignias }: CalendarioMesProps) {
  return (
    <div className="flex min-w-0 flex-col gap-2">
      <table className="w-full table-fixed border-separate border-spacing-1">
        <caption className="sr-only">Cortes y pagos de {etiquetaPeriodo(periodo)}</caption>
        <thead>
          <tr>
            {diasSemana.map((dia) => (
              <th abbr={dia} className="p-0.5 text-label font-normal text-text-2" key={dia} scope="col">
                <span aria-hidden="true">{dia === "miércoles" ? "X" : dia.charAt(0).toUpperCase()}</span>
                <span className="sr-only">{dia}</span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {semanasDe(periodo).map((semana, fila) => (
            <tr key={fila}>
              {semana.map((fecha, columna) =>
                fecha ? (
                  <td
                    aria-current={fecha === hoy ? "date" : undefined}
                    className="h-16 overflow-hidden rounded-inner border border-border p-1 align-top max-shell:p-0.5 aria-[current=date]:border-2 aria-[current=date]:border-accent-text max-shell:h-12"
                    key={fecha}
                  >
                    <span className="num block text-label font-bold tracking-normal">
                      <span aria-hidden="true">{Number(fecha.slice(8))}</span>
                      <span className="sr-only">{fechaLarga(fecha)}</span>
                    </span>
                    <ul className="m-0 flex list-none flex-col gap-0.5 p-0">
                      {entradas
                        .filter((entrada) => entrada.fecha === fecha)
                        .map((entrada) => (
                          <li
                            className={`flex min-w-0 items-center gap-0.5 rounded-sm px-0.5 max-shell:justify-center max-shell:gap-0 max-shell:px-0 text-label font-semibold tracking-normal ${clasesTipo[entrada.tipo]}`}
                            key={`${entrada.tipo}-${entrada.texto}`}
                            title={entrada.texto}
                          >
                            <InsigniaTarjeta insignia={insignias.get(entrada.tarjeta)} invertida={entrada.tipo === "pago"} />
                            <span aria-hidden="true">{simbolos[entrada.tipo].trim()}</span>
                            <span className="truncate max-shell:sr-only">
                              {/* La insignia ya dice la tarjeta: en corte y pago basta el tipo. */}
                              {entrada.tipo === "corte" || entrada.tipo === "pago" ? nombresTipo[entrada.tipo] : entrada.texto}
                            </span>
                          </li>
                        ))}
                    </ul>
                  </td>
                ) : (
                  <td key={`hueco-${columna}`} />
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
      <ul aria-label="Leyenda" className="m-0 flex list-none flex-wrap justify-center gap-x-3 gap-y-1 p-0 text-xs text-text-2">
        {tipos.map((tipo) => (
          <li className="flex items-center gap-1.5" key={tipo}>
            <span aria-hidden="true" className={`inline-block h-2.5 w-3.5 rounded-sm ${clasesTipo[tipo]}`} />
            {simbolos[tipo]}
            {nombresTipo[tipo]}
          </li>
        ))}
        {[...insignias.values()].map((insignia) => (
          <li className="flex items-center gap-1.5" key={insignia.letra}>
            <InsigniaTarjeta insignia={insignia} />
            <span aria-hidden="true">{insignia.nombre}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
