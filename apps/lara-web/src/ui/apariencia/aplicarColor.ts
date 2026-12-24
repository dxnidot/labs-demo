import { esDisenada, generarPaleta, matizDe, type PreferenciaColor } from "../../domain/Paletas";
import { aplicarIconos } from "./aplicarIconos";

/**
 * Aplica el color a <html>: las paletas diseñadas son bloques data-color de index.css; las generadas y
 * el color libre redefinen sus mismas variables. data-tono="pastel" delimita los rellenos claros.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function aplicarColor(color: PreferenciaColor): void {
  aplicarVariables(color);
  aplicarIconos();
}

function aplicarVariables(color: PreferenciaColor): void {
  const raiz = document.documentElement;
  const anteriores = Array.from(raiz.style).filter((nombre) => nombre.startsWith("--color-"));
  for (const nombre of anteriores) {
    raiz.style.removeProperty(nombre);
  }
  delete raiz.dataset.color;
  delete raiz.dataset.tono;

  if (esDisenada(color.paleta)) {
    if (color.paleta !== "grafito") {
      raiz.dataset.color = color.paleta;
    }
    return;
  }

  const tono = color.paleta !== "libre" && color.tono === "intenso" ? "normal" : color.tono;
  for (const [modo, variables] of Object.entries(generarPaleta(matizDe(color), tono))) {
    for (const [nombre, valor] of Object.entries(variables)) {
      raiz.style.setProperty(`--color-${nombre}-${modo}`, valor);
    }
  }
  if (tono === "pastel") {
    raiz.dataset.tono = "pastel";
  }
}
