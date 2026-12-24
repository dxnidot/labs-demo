import type { PreferenciasUi } from "../../domain/PreferenciasUi";

/**
 * Preferencias de la interfaz que irán al backend (GET/PUT /preferencias, aún no existe).
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export interface PreferenciasUiPort {
  leer(): Promise<PreferenciasUi>;
  guardar(preferencias: PreferenciasUi): Promise<void>;
}
