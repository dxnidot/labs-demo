import { aplicarComando, nombresWidgets, type ComandoWidgets } from "../domain/Widgets";
import { adaptadores } from "../infrastructure/composition";
import { usePreferenciasUi } from "./usePreferenciasUi";

const verbos: Record<ComandoWidgets["accion"], string> = {
  agregar: "puse",
  quitar: "quité",
  mover: "moví",
};

/**
 * Aplica las órdenes de pantalla escritas en el chat. Devuelve la respuesta de Lara, o null si el
 * mensaje debe ir al agente.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useComandosWidgets(puedeVerFinanzas: boolean) {
  const { preferencias, cambiar } = usePreferenciasUi();

  return (texto: string): string | null => {
    const comando = puedeVerFinanzas ? adaptadores.interprete.interpretar(texto) : null;
    if (!comando) {
      return null;
    }
    cambiar({ widgetsFinanzas: aplicarComando(preferencias.widgetsFinanzas, comando) });
    const nombres = comando.widgets.map((id) => nombresWidgets[id]).join(", ");
    const destino = comando.posicion ? ` ${comando.posicion}` : "";
    return `Hecho: ${verbos[comando.accion]} ${nombres}${destino} en Finanzas.`;
  };
}
