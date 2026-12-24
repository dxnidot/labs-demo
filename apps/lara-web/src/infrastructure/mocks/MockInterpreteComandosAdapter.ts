// MOCK: interpreta órdenes sobre widgets, modo y color con reglas fijas, hasta que Lara tenga herramientas para ello.
import type { InterpreteComandosPort } from "../../application/ports/InterpreteComandosPort";
import type { PreferenciaTema } from "../../domain/Apariencia";
import type { Comando } from "../../domain/Comando";
import type { IdPaleta, Tono } from "../../domain/Paletas";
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

const modos: Array<[RegExp, PreferenciaTema]> = [
  [/^(?:oscuro|dark|noche)$/, "oscuro"],
  [/^(?:claro|light|dia)$/, "claro"],
  [/^sistema$/, "sistema"],
];

const tonos: Array<[RegExp, Tono]> = [
  [/^(?:pastel|suave|claritos?|palido)$/, "pastel"],
  [/^(?:intenso|vivo|fuerte|saturado)$/, "intenso"],
  [/^(?:normal|estandar)$/, "normal"],
];

/** Nombre hablado → paleta propia (diseñada o generada) y matiz para cuando lleva tono. */
const colores: Record<string, { paleta: IdPaleta | null; matiz: number }> = {
  grafito: { paleta: "grafito", matiz: 215 },
  gris: { paleta: "grafito", matiz: 215 },
  oceano: { paleta: "oceano", matiz: 185 },
  teal: { paleta: "oceano", matiz: 185 },
  ambar: { paleta: "ambar", matiz: 38 },
  naranja: { paleta: "naranja", matiz: 25 },
  esmeralda: { paleta: "esmeralda", matiz: 150 },
  verde: { paleta: "esmeralda", matiz: 140 },
  coral: { paleta: "coral", matiz: 350 },
  rosa: { paleta: "coral", matiz: 330 },
  rojo: { paleta: "rojo", matiz: 355 },
  azul: { paleta: "azul", matiz: 222 },
  celeste: { paleta: null, matiz: 200 },
  cian: { paleta: "cian", matiz: 197 },
  turquesa: { paleta: "turquesa", matiz: 175 },
  indigo: { paleta: "indigo", matiz: 245 },
  violeta: { paleta: "violeta", matiz: 266 },
  morado: { paleta: "violeta", matiz: 280 },
  magenta: { paleta: "magenta", matiz: 320 },
  amarillo: { paleta: "amarillo", matiz: 46 },
  lima: { paleta: "lima", matiz: 85 },
  cafe: { paleta: null, matiz: 25 },
};

const rellenoApariencia = new Set(
  "a al de del el la en lo me por favor y modo tema color tono pon ponme cambia cambiame cambiar quiero usa activa mas".split(" "),
);

/** Sin una de estas palabras, el mensaje puede ser la respuesta a una pregunta de Lara. */
const disparadores = new Set("pon ponme cambia cambiame cambiar usa activa modo tema color tono".split(" "));

/** El color con tono usa el matiz libre; sin tono, la paleta que tenga ese nombre. */
function ordenDeColor(nombre: string | undefined, tono: Tono | undefined): Comando | null {
  if (!nombre) {
    return tono ? { tipo: "color", tono } : null;
  }
  const { paleta, matiz } = colores[nombre];
  const propia = paleta && (!tono || paleta === "grafito");
  return propia ? { tipo: "color", paleta } : { tipo: "color", paleta: "libre", matiz, tono: tono ?? "normal" };
}

/**
 * «modo oscuro», «pon el rojo», «cambia a light», «azul pastel»; null si sobra cualquier palabra o si es
 * una palabra suelta.
 */
function interpretarApariencia(palabras: string[]): Comando[] | null {
  let tema: PreferenciaTema | undefined;
  let nombre: string | undefined;
  let tono: Tono | undefined;
  let hablaDeColor = false;
  let conDisparador = false;

  for (const palabra of palabras) {
    const modo = modos.find(([patron]) => patron.test(palabra))?.[1];
    const matizado = tonos.find(([patron]) => patron.test(palabra))?.[1];
    conDisparador ||= disparadores.has(palabra);
    if (modo) {
      tema = modo;
    } else if (matizado) {
      tono = matizado;
    } else if (Object.hasOwn(colores, palabra)) {
      nombre = palabra;
    } else if (rellenoApariencia.has(palabra)) {
      hablaDeColor ||= palabra === "color" || palabra === "tono";
    } else {
      return null;
    }
  }

  // Sin verbo ni «modo»/«color», solo vale la frase fija de color con tono («azul pastel»).
  const fraseFija = nombre !== undefined && tono !== undefined && tema === undefined;
  if (!conDisparador && !fraseFija) {
    return null;
  }
  const color = nombre || hablaDeColor ? ordenDeColor(nombre, tono) : null;
  const ordenes: Comando[] = [...(tema ? [{ tipo: "modo" as const, tema }] : []), ...(color ? [color] : [])];
  return ordenes.length > 0 ? ordenes : null;
}

/**
 * Solo reconoce la frase si la entiende entera (una acción y al menos un widget); cualquier palabra de
 * más hace que el mensaje vaya al agente.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class MockInterpreteComandosAdapter implements InterpreteComandosPort {
  interpretar(texto: string): Comando[] | null {
    const palabras = marcar(texto);
    return palabras.some((palabra) => marca.test(palabra))
      ? this.interpretarWidgets(palabras)
      : interpretarApariencia(palabras);
  }

  private interpretarWidgets(palabras: string[]): Comando[] | null {
    const widgets: IdWidget[] = [];
    let accion: ComandoWidgets["accion"] | undefined;
    let posicion: ComandoWidgets["posicion"];

    for (const palabra of palabras) {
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
    return [{ tipo: "widgets", accion, widgets: [...new Set(widgets)], posicion }];
  }
}
