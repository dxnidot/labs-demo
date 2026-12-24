/** Estrella de LaraLogo como SVG suelto: el favicon no puede leer variables CSS de la página. */
function favicon(claro: string, oscuro: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><style>:root{color:${claro}}@media (prefers-color-scheme:dark){:root{color:${oscuro}}}</style><path d="M12 1l2.6 7.4L22 11l-7.4 2.6L12 21l-2.6-7.4L2 11l7.4-2.6z" fill="currentColor"/></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

/**
 * Lleva el color activo al icono de la pestaña y a las metas theme-color del navegador, leyendo las
 * variables ya aplicadas a <html>.
 * @author Daniel Tovar
 * @since 2026-12-24
 */
export function aplicarIconos(): void {
  const estilo = getComputedStyle(document.documentElement);
  const variable = (nombre: string) => estilo.getPropertyValue(`--color-${nombre}`).trim();

  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"][data-tema]')) {
    const fondo = variable(`fondo-${meta.dataset.tema}`);
    if (fondo) {
      meta.setAttribute("content", fondo);
    }
  }

  const icono = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
  const claro = variable("acento-texto-claro");
  const oscuro = variable("acento-texto-oscuro");
  if (icono && claro && oscuro) {
    icono.href = favicon(claro, oscuro);
  }
}
