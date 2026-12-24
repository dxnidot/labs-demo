import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { preferenciasUiPorDefecto, type PreferenciasUi } from "../domain/PreferenciasUi";
import { adaptadores } from "../infrastructure/composition";
import { aplicarColor } from "./apariencia/aplicarColor";

interface PreferenciasUiValue {
  preferencias: PreferenciasUi;
  cambiar: (cambios: Partial<PreferenciasUi>) => void;
}

const PreferenciasUiContext = createContext<PreferenciasUiValue | null>(null);

/**
 * Lee las preferencias de interfaz del puerto, las comparte y guarda cada cambio.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function PreferenciasUiProvider({ children }: { children: ReactNode }) {
  const [preferencias, setPreferencias] = useState(preferenciasUiPorDefecto);
  const actuales = useRef(preferencias);

  useEffect(() => {
    let activo = true;
    adaptadores.preferenciasUi
      .leer()
      .then((guardadas) => {
        if (activo) {
          actuales.current = guardadas;
          setPreferencias(guardadas);
        }
      })
      .catch(() => undefined); // sin preferencias se usan las de por defecto
    return () => {
      activo = false;
    };
  }, []);

  // El color se queda en <html> al cerrar sesión: el login lo muestra hasta que se recargue.
  useEffect(() => aplicarColor(preferencias.color), [preferencias.color]);

  const cambiar = useCallback((cambios: Partial<PreferenciasUi>) => {
    actuales.current = { ...actuales.current, ...cambios };
    setPreferencias(actuales.current);
    adaptadores.preferenciasUi.guardar(actuales.current).catch(() => undefined);
  }, []);

  return (
    <PreferenciasUiContext.Provider value={{ preferencias, cambiar }}>{children}</PreferenciasUiContext.Provider>
  );
}

/**
 * Accede a las preferencias de interfaz compartidas.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function usePreferenciasUi(): PreferenciasUiValue {
  const contexto = useContext(PreferenciasUiContext);
  if (!contexto) {
    throw new Error("usePreferenciasUi debe usarse dentro de PreferenciasUiProvider.");
  }
  return contexto;
}
