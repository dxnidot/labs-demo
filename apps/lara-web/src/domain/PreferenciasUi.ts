/** Secciones que se pueden marcar como favoritas (Inicio va siempre en la barra inferior). */
export type SeccionFavorita = "finanzas" | "calendario" | "documentos" | "contabilidad";

import { colorPorDefecto, type PreferenciaColor } from "./Paletas";
import { catalogoCalendario, catalogoInicio, widgetsPorDefecto, type IdWidget } from "./Widgets";

export type PosicionChat = "derecha" | "abajo";

export interface PreferenciasChat {
  visible: boolean;
  posicion: PosicionChat;
  /** Ancho en píxeles cuando está a la derecha. */
  ancho: number;
  /** Alto en píxeles cuando está abajo. */
  alto: number;
}

export interface PreferenciasUi {
  favoritos: SeccionFavorita[];
  barraOculta: boolean;
  chat: PreferenciasChat;
  /** Widgets visibles en Finanzas, en su orden. */
  widgetsFinanzas: IdWidget[];
  color: PreferenciaColor;
  widgetsCalendario: IdWidget[];
  widgetsInicio: IdWidget[];
}

export const preferenciasUiPorDefecto: PreferenciasUi = {
  favoritos: [],
  barraOculta: false,
  chat: { visible: true, posicion: "derecha", ancho: 360, alto: 320 },
  widgetsFinanzas: widgetsPorDefecto,
  color: colorPorDefecto,
  widgetsCalendario: catalogoCalendario,
  widgetsInicio: catalogoInicio,
};
