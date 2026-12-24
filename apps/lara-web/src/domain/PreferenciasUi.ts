/** Secciones que se pueden marcar como favoritas (Inicio va siempre en la barra inferior). */
export type SeccionFavorita = "finanzas" | "calendario" | "documentos" | "contabilidad";

export interface PreferenciasUi {
  favoritos: SeccionFavorita[];
  barraOculta: boolean;
}

export const preferenciasUiPorDefecto: PreferenciasUi = { favoritos: [], barraOculta: false };
