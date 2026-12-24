// MOCK: interpreta órdenes sobre widgets con reglas fijas, hasta que Lara tenga herramientas para ello.
import type { InterpreteComandosPort } from "../../application/ports/InterpreteComandosPort";
import type { ComandoWidgets, IdWidget } from "../../domain/Widgets";

/** De la frase más larga a la más corta, para que "próximos pagos" gane a "pago". */
const frases: Array<[RegExp, IdWidget]> = [
  [/\bgastos por categoria\b/g, "categorias"],
  [/\bingresos (?:vs|contra|y) gastos\b/g, "grafica"],
  [/\bultimos movimientos\b/g, "movimientos"],
  [/\bresumen del mes\b/g, "cifras"],
  [/\bproximos pagos\b/g, "proximos-pagos"],
  [/\bproximo pago\b/g, "proximo-pago"],
  [/\bmovimientos\b/g, "movimientos"],
  [/\bcategorias\b/g, "categorias"],
  [/\bgrafica\b/g, "grafica"],
  [/\btotal\b/g, "total"],
];

const acciones: Array<[RegExp, ComandoWidgets["accion"]]> = [
  [/^(?:pon|ponme|agrega|agregame|anade|anademe|muestra|muestrame|activa)$/, "agregar"],
  [/^(?:quita|quitame|elimina|oculta|saca)$/, "quitar"],
  [/^(?:mueve|manda|sube|baja)$/, "mover"],
];

const relleno = new Set(
  "a al de del el en finanzas la las los lo me por favor tambien y e widget widgets tarjeta tarjetas trading hasta".split(" "),
);

const marca = /^w:(.+)$/;

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ");
}

/** Sustituye los nombres de widgets por marcas; "MX" y "USA" solo cuentan si la frase habla de trading. */
function marcar(texto: string): string[] {
  let marcado = normalizar(texto);
  for (const [patron, id] of frases) {
    marcado = marcado.replace(patron, ` w:${id} `);
  }
  if (/\btrading\b/.test(marcado)) {
    const mencionaCuenta = /\b(?:mx|mexico|usa|eeuu)\b/.test(marcado);
    marcado = mencionaCuenta
      ? marcado.replace(/\b(?:mx|mexico)\b/g, " w:trading-mx ").replace(/\b(?:usa|eeuu)\b/g, " w:trading-usa ")
      : marcado.replace(/\btrading\b/, " w:trading-mx w:trading-usa ");
  }
  return marcado.split(/\s+/).filter(Boolean);
}

/**
 * Solo reconoce la frase si la entiende entera (una acción y al menos un widget); cualquier palabra de
 * más hace que el mensaje vaya al agente.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class MockInterpreteComandosAdapter implements InterpreteComandosPort {
  interpretar(texto: string): ComandoWidgets | null {
    const widgets: IdWidget[] = [];
    let accion: ComandoWidgets["accion"] | undefined;
    let posicion: ComandoWidgets["posicion"];

    for (const palabra of marcar(texto)) {
      const id = marca.exec(palabra)?.[1] as IdWidget | undefined;
      const verbo = acciones.find(([patron]) => patron.test(palabra))?.[1];
      if (id) {
        widgets.push(id);
      } else if (verbo && !accion) {
        accion = verbo;
        posicion = palabra === "sube" ? "arriba" : palabra === "baja" ? "abajo" : posicion;
      } else if (/^(?:arriba|primero|principio|inicio)$/.test(palabra)) {
        posicion = "arriba";
      } else if (/^(?:abajo|final|ultimo)$/.test(palabra)) {
        posicion = "abajo";
      } else if (!relleno.has(palabra)) {
        return null;
      }
    }

    if (!accion || widgets.length === 0 || (accion === "mover" && !posicion)) {
      return null;
    }
    return { accion, widgets: [...new Set(widgets)], posicion };
  }
}
