import { useCallback, useEffect, useState } from "react";
import { preferenciasUiPorDefecto, type PreferenciasUi } from "../domain/PreferenciasUi";
import { adaptadores } from "../infrastructure/composition";

/**
 * Lee las preferencias de interfaz del puerto y guarda cada cambio.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function usePreferenciasUi() {
  const [preferencias, setPreferencias] = useState(preferenciasUiPorDefecto);

  useEffect(() => {
    let activo = true;
    adaptadores.preferenciasUi
      .leer()
      .then((guardadas) => {
        if (activo) {
          setPreferencias(guardadas);
        }
      })
      .catch(() => undefined); // sin preferencias se usan las de por defecto
    return () => {
      activo = false;
    };
  }, []);

  const cambiar = useCallback(
    (cambios: Partial<PreferenciasUi>) => {
      const siguientes = { ...preferencias, ...cambios };
      setPreferencias(siguientes);
      adaptadores.preferenciasUi.guardar(siguientes).catch(() => undefined);
    },
    [preferencias],
  );

  return { preferencias, cambiar };
}
