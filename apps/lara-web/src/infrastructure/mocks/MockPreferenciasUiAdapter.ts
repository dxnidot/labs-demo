// MOCK: preferencias en memoria hasta que exista /preferencias; se pierden al recargar.
import type { PreferenciasUiPort } from "../../application/ports/PreferenciasUiPort";
import { preferenciasUiPorDefecto, type PreferenciasUi } from "../../domain/PreferenciasUi";

/**
 * Cumple PreferenciasUiPort sin persistir nada en el navegador.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export class MockPreferenciasUiAdapter implements PreferenciasUiPort {
  private preferencias: PreferenciasUi = preferenciasUiPorDefecto;

  leer(): Promise<PreferenciasUi> {
    return Promise.resolve(this.preferencias);
  }

  guardar(preferencias: PreferenciasUi): Promise<void> {
    this.preferencias = preferencias;
    return Promise.resolve();
  }
}
