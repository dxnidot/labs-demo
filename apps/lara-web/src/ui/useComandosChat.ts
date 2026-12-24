import { temasUi } from "../domain/Apariencia";
import type { Comando } from "../domain/Comando";
import { matizDe, nombreDeColor, type PreferenciaColor } from "../domain/Paletas";
import { aplicarComando, nombresWidgets, type ComandoWidgets } from "../domain/Widgets";
import { adaptadores } from "../infrastructure/composition";
import { useApariencia } from "./apariencia/useApariencia";
import { usePreferenciasUi } from "./usePreferenciasUi";

const verbos: Record<ComandoWidgets["accion"], string> = {
  agregar: "puse",
  quitar: "quité",
  mover: "moví",
};

function colorPedido(actual: PreferenciaColor, orden: Extract<Comando, { tipo: "color" }>): PreferenciaColor {
  if (!orden.paleta) {
    return { paleta: "libre", matiz: matizDe(actual), tono: orden.tono ?? "normal" };
  }
  return { paleta: orden.paleta, matiz: orden.matiz ?? actual.matiz, tono: orden.tono ?? "normal" };
}

/**
 * Aplica las órdenes de pantalla escritas en el chat (widgets, modo y color). Devuelve la respuesta de
 * Lara, o null si el mensaje debe ir al agente.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function useComandosChat(puedeVerFinanzas: boolean) {
  const { preferencias, cambiar } = usePreferenciasUi();
  const { cambiarTema } = useApariencia();

  function ejecutar(orden: Comando): string {
    if (orden.tipo === "modo") {
      cambiarTema(orden.tema);
      return `modo ${temasUi.find((tema) => tema.id === orden.tema)?.nombre.toLowerCase()}`;
    }
    if (orden.tipo === "color") {
      const color = colorPedido(preferencias.color, orden);
      cambiar({ color });
      return `color ${nombreDeColor(color)}`;
    }
    cambiar({ widgetsFinanzas: aplicarComando(preferencias.widgetsFinanzas, orden) });
    const nombres = orden.widgets.map((id) => nombresWidgets[id]).join(", ");
    const destino = orden.posicion ? ` ${orden.posicion}` : "";
    return `${verbos[orden.accion]} ${nombres}${destino} en Finanzas`;
  }

  return (texto: string): string | null => {
    const ordenes = adaptadores.interprete.interpretar(texto);
    if (!ordenes || (!puedeVerFinanzas && ordenes.some((orden) => orden.tipo === "widgets"))) {
      return null;
    }
    return `Hecho: ${ordenes.map(ejecutar).join(", ")}.`;
  };
}
