export interface ColumnaTabla {
  key: string;
  label: string;
}

export type Celda = string | number;
export type FilaTabla = Record<string, Celda>;

export interface PuntoGrafica {
  label: string;
  value: number;
}

const formatoNumero = new Intl.NumberFormat("es-MX", { maximumFractionDigits: 2 });

function esRegistro(valor: unknown): valor is Record<string, unknown> {
  return typeof valor === "object" && valor !== null && !Array.isArray(valor);
}

function esCelda(valor: unknown): valor is Celda {
  return typeof valor === "string" || (typeof valor === "number" && Number.isFinite(valor));
}

export function formatearCelda(valor: Celda | undefined): string {
  if (valor === undefined) {
    return "—";
  }
  return typeof valor === "number" ? formatoNumero.format(valor) : valor;
}

/** Filas que llegan del modelo de datos del agente: se descarta lo que no sea texto o número. */
export function leerFilas(valor: unknown): FilaTabla[] {
  if (!Array.isArray(valor)) {
    return [];
  }
  return valor
    .filter(esRegistro)
    .map((fila) =>
      Object.fromEntries(
        Object.entries(fila).filter((entrada): entrada is [string, Celda] => esCelda(entrada[1])),
      ),
    );
}

/** Puntos de gráfica válidos: etiqueta de texto y valor numérico no negativo. */
export function leerPuntos(valor: unknown): PuntoGrafica[] {
  return leerFilas(valor).flatMap(({ label, value }) =>
    typeof label === "string" && typeof value === "number" && value >= 0 ? [{ label, value }] : [],
  );
}
