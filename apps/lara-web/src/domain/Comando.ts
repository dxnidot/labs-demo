import type { PreferenciaTema } from "./Apariencia";
import type { IdPaleta, Tono } from "./Paletas";
import type { ComandoWidgets } from "./Widgets";

/** Orden sobre la pantalla reconocida en un mensaje del chat. */
export type Comando =
  | ({ tipo: "widgets" } & ComandoWidgets)
  | { tipo: "modo"; tema: PreferenciaTema }
  /** Sin paleta, el tono se aplica al color actual. */
  | { tipo: "color"; paleta?: IdPaleta; matiz?: number; tono?: Tono };
