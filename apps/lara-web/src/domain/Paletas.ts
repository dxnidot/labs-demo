import { ajustarContraste, contraste, hslAHex, mezclar, peorContraste } from "./Color";

export type Tono = "pastel" | "normal" | "intenso";
export type Modo = "claro" | "oscuro";

/** Paletas fijas de index.css (Grafito es la de por defecto). */
export const paletasDisenadas = [
  { id: "grafito", nombre: "Grafito", matiz: 215 },
  { id: "oceano", nombre: "Océano", matiz: 185 },
  { id: "ambar", nombre: "Ámbar", matiz: 38 },
  { id: "esmeralda", nombre: "Esmeralda", matiz: 150 },
  { id: "coral", nombre: "Rosa coral", matiz: 350 },
  { id: "azul", nombre: "Azul", matiz: 222 },
  { id: "violeta", nombre: "Violeta", matiz: 266 },
] as const;

/** Paletas calculadas a partir de su matiz. */
export const paletasGeneradas = [
  { id: "rojo", nombre: "Rojo", matiz: 355 },
  { id: "naranja", nombre: "Naranja", matiz: 25 },
  { id: "amarillo", nombre: "Amarillo", matiz: 46 },
  { id: "lima", nombre: "Lima", matiz: 85 },
  { id: "turquesa", nombre: "Turquesa", matiz: 175 },
  { id: "cian", nombre: "Cian", matiz: 197 },
  { id: "indigo", nombre: "Índigo", matiz: 245 },
  { id: "magenta", nombre: "Magenta", matiz: 320 },
] as const;

export type IdPaleta =
  | (typeof paletasDisenadas)[number]["id"]
  | (typeof paletasGeneradas)[number]["id"]
  | "libre";

export interface PreferenciaColor {
  paleta: IdPaleta;
  /** Matiz del color libre, 0–359. */
  matiz: number;
  tono: Tono;
}

export const colorPorDefecto: PreferenciaColor = { paleta: "grafito", matiz: 220, tono: "normal" };

export function esDisenada(paleta: IdPaleta): boolean {
  return paletasDisenadas.some((disenada) => disenada.id === paleta);
}

export function matizDe({ paleta, matiz }: PreferenciaColor): number {
  const fija = [...paletasDisenadas, ...paletasGeneradas].find((opcion) => opcion.id === paleta);
  return fija ? fija.matiz : matiz;
}

export function nombreDeColor({ paleta, tono }: PreferenciaColor): string {
  const fija = [...paletasDisenadas, ...paletasGeneradas].find((opcion) => opcion.id === paleta);
  const nombre = fija ? fija.nombre : "Personalizado";
  return esDisenada(paleta) || tono === "normal" ? nombre : `${nombre} ${tono}`;
}

/** Colores de partida de una paleta en un modo, antes de ajustar el contraste. */
export interface BasePaleta {
  fondo: string;
  brillo1: string;
  brillo2: string;
  tinta: string;
  tinta2: string;
  /** Relleno de botones y selección. */
  acento: string;
  /** El acento usado como texto, ícono, foco o serie. */
  acentoTexto: string;
  acento2: string;
  serie3: string;
  serie4: string;
}

/** Opacidad del vidrio en cada modo (igual que --color-vidrio-* de index.css). */
const alfaVidrio: Record<Modo, number> = { claro: 0.74, oscuro: 0.06 };

/** Colores de estado y de control: no siguen al acento, pero se ajustan a cada fondo. */
const fijos: Record<Modo, { control: string; exito: string; aviso: string; peligro: string; serie5: string }> = {
  claro: {
    control: hslAHex(215, 16, 47),
    exito: hslAHex(175, 80, 21),
    aviso: hslAHex(215, 14, 34),
    peligro: hslAHex(221, 39, 11),
    serie5: hslAHex(193, 82, 31),
  },
  oscuro: {
    control: hslAHex(216, 15, 49),
    exito: hslAHex(171, 77, 64),
    aviso: hslAHex(216, 18, 70),
    peligro: hslAHex(216, 12, 84),
    serie5: hslAHex(187, 92, 69),
  },
};

/**
 * Variables de una paleta (sin el sufijo -claro u -oscuro de index.css), con el contraste medido contra
 * el peor fondo: base, brillos del degradado, superficie suave y el vidrio encima de cada uno.
 */
export function construirPaleta(base: BasePaleta, modo: Modo, pastel = false): Record<string, string> {
  const oscuro = modo === "oscuro";
  const blanco = hslAHex(0, 0, 100);
  const vidrio = (debajo: string) => mezclar(blanco, debajo, alfaVidrio[modo]);

  // Un brillo demasiado intenso se acerca al fondo hasta que el texto secundario se lea encima.
  const atenuar = (brillo: string) => {
    let atenuado = brillo;
    for (let paso = 1; paso <= 20 && peorContraste(base.tinta2, [atenuado, vidrio(atenuado)]) < 4.6; paso += 1) {
      atenuado = mezclar(base.fondo, brillo, paso / 20);
    }
    return atenuado;
  };
  const brillo1 = atenuar(base.brillo1);
  const brillo2 = atenuar(base.brillo2);
  const superficie = vidrio(base.fondo);
  const suave = mezclar(base.tinta, base.fondo, 0.07);
  const fondos = [base.fondo, superficie, suave, brillo1, brillo2, vidrio(brillo1), vidrio(brillo2)];
  const legible = (color: string, minimo = 4.5) => ajustarContraste(color, fondos, minimo, oscuro);

  const acentoTexto = legible(base.acentoTexto);
  let acento = pastel ? base.acento : acentoTexto;
  const casiNegro = hslAHex(24, 14, 7);
  const ink = contraste(blanco, acento) >= contraste(casiNegro, acento) ? blanco : casiNegro;
  acento = ajustarContraste(acento, [ink], 4.5, ink === casiNegro);
  const hover = mezclar(oscuro ? blanco : hslAHex(0, 0, 0), acento, 0.15);
  const estado = fijos[modo];

  return {
    fondo: base.fondo,
    superficie,
    suave,
    "brillo-1": brillo1,
    "brillo-2": brillo2,
    tinta: legible(base.tinta),
    "tinta-2": legible(base.tinta2),
    acento,
    "acento-texto": acentoTexto,
    "acento-hover": contraste(ink, hover) >= 4.5 ? hover : acento,
    "acento-ink": ink,
    "acento-muted": ink,
    "acento-2": legible(base.acento2),
    "serie-3": legible(base.serie3, 3),
    "serie-4": legible(base.serie4, 3),
    "serie-5": legible(estado.serie5, 3),
    control: legible(estado.control, 3),
    exito: legible(estado.exito),
    aviso: legible(estado.aviso),
    peligro: legible(estado.peligro),
  };
}

const luzPorTono: Record<Tono, { saturacion: number; claro: number; oscuro: number }> = {
  pastel: { saturacion: 75, claro: 80, oscuro: 82 },
  normal: { saturacion: 72, claro: 40, oscuro: 66 },
  intenso: { saturacion: 92, claro: 34, oscuro: 58 },
};

/** Paleta de un matiz y un tono en ambos modos (genPal de la maqueta). */
export function generarPaleta(matiz: number, tono: Tono): Record<Modo, Record<string, string>> {
  const h = matiz;
  const { saturacion: s, claro: luzClara, oscuro: luzOscura } = luzPorTono[tono];
  const pastel = tono === "pastel";

  return {
    claro: construirPaleta(
      {
        fondo: hslAHex(h, pastel ? 70 : 55, pastel ? 93 : 95),
        brillo1: hslAHex(h, 75, 88),
        brillo2: hslAHex(h + 30, 65, 90),
        tinta: hslAHex(h, 50, 11),
        tinta2: hslAHex(h, 25, 35),
        acento: hslAHex(h, s, luzClara),
        acentoTexto: hslAHex(h, pastel ? 65 : s, pastel ? 36 : luzClara),
        acento2: hslAHex(h + 35, 70, 38),
        serie3: hslAHex(h + 150, 60, 36),
        serie4: hslAHex(h + 210, 60, 36),
      },
      "claro",
      pastel,
    ),
    oscuro: construirPaleta(
      {
        fondo: hslAHex(h, 55, 5),
        brillo1: hslAHex(h, 75, 28),
        brillo2: hslAHex(h - 25, 65, 20),
        tinta: hslAHex(h, 60, 94),
        tinta2: hslAHex(h, 20, 72),
        acento: hslAHex(h, s, luzOscura),
        acentoTexto: hslAHex(h, s, luzOscura),
        acento2: hslAHex(h + 35, 75, 66),
        serie3: hslAHex(h + 150, 65, 66),
        serie4: hslAHex(h + 210, 65, 66),
      },
      "oscuro",
      pastel,
    ),
  };
}
