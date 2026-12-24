interface LaraLogoProps {
  className?: string;
  tamano?: number;
}

/**
 * Logo de Lara (estrella de cuatro puntas) que toma su color de currentColor.
 * @author Daniel Tovar
 * @since 2026-09-30
 * @modified Daniel Tovar 2026-09-30 Variante soloL: solo el path de la L, sin círculo.
 * @modified Daniel Tovar 2026-12-24 Estrella de cuatro puntas de la maqueta en lugar de la L.
 */
export function LaraLogo({ className = "text-accent-text", tamano = 22 }: LaraLogoProps) {
  return (
    <svg aria-hidden="true" className={className} height={tamano} viewBox="0 0 24 24" width={tamano}>
      <path d="M12 1l2.6 7.4L22 11l-7.4 2.6L12 21l-2.6-7.4L2 11l7.4-2.6z" fill="currentColor" />
    </svg>
  );
}
