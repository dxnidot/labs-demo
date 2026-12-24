type Registro = Record<string, unknown>;

function esRegistro(value: unknown): value is Registro {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Mensajes A2UI v1.0 que trae la respuesta de una herramienta. El texto del modelo no cuenta: solo
 * el código de las herramientas puede pedir interfaz. La validación contra el catálogo es de la UI.
 */
export function leerA2ui(content: unknown): unknown[] {
  if (!esRegistro(content) || !Array.isArray(content.parts)) {
    return [];
  }
  return content.parts.filter(esRegistro).flatMap((part) => {
    const respuesta = esRegistro(part.functionResponse) ? part.functionResponse.response : null;
    if (!esRegistro(respuesta) || !Array.isArray(respuesta.a2ui)) {
      return [];
    }
    return respuesta.a2ui.filter((mensaje) => esRegistro(mensaje) && mensaje.version === "1.0");
  });
}
