import { CircleHelp, Send } from "lucide-react";
import { usarMocks } from "../infrastructure/composition";
import { useApariencia } from "./apariencia/useApariencia";
import { claseFoco } from "./components/foco";
import { IndicadorMock } from "./components/IndicadorMock";
import { LaraLogo } from "./components/LaraLogo";
import { SelectorModo } from "./components/SelectorModo";
import { useTituloDocumento } from "./tituloDocumento";

interface LoginPageProps {
  comprobando: boolean;
  redirigiendo: boolean;
  error: string | null;
  onLogin: () => void;
}

const datosLogin = ["realm: lab", "cliente: lara-web", "flujo: PKCE"];

function textoBoton(redirigiendo: boolean, error: string | null): string {
  if (redirigiendo) {
    return "Redirigiendo a Keycloak…";
  }
  return error ? "Reintentar" : "Continuar con Keycloak";
}

/**
 * Pantalla de login de Lara: un solo botón que redirige a Keycloak (sin formulario propio).
 * @author Daniel Tovar
 * @since 2026-09-30
 * @modified Daniel Tovar 2026-09-30 Scroll propio en ventanas bajas (body no desplaza) y chip Finanzas con contraste AA.
 * @modified Daniel Tovar 2026-10-10 Renombra identificadores de Keycloak según ADR-0006.
 * @modified Daniel Tovar 2026-10-10 Título del documento "Iniciar sesión · Lara".
 * @modified Daniel Tovar 2026-12-24 Rediseño de la maqueta: tarjeta de vidrio, selector de modo y estados
 * normal, redirigiendo y error.
 * @modified Daniel Tovar 2026-12-24 Manrope, foco de 3px y acento de texto de la maqueta.
 * El color es el último elegido dentro de la app mientras no se recargue. Pendiente: sin la clave
 * "lara.color" (no aprobada), tras recargar o volver de Keycloak se ve Grafito.
 */
export function LoginPage({ comprobando, redirigiendo, error, onLogin }: LoginPageProps) {
  useTituloDocumento("Iniciar sesión · Lara");
  const { tema, cambiarTema } = useApariencia();
  return (
    <div className="fondo-lara h-dvh overflow-y-auto font-sans text-text">
      <main className="flex min-h-full flex-col items-center gap-4 p-4 sm:p-6">
        <div className="self-end">
          <SelectorModo onCambiar={cambiarTema} tema={tema} />
        </div>
        <section
          aria-labelledby="titulo-login"
          className="my-auto flex w-full max-w-100 flex-col gap-3.5 rounded-card border border-border bg-glass px-6 py-8 text-center shadow-card sm:px-8"
        >
          <span className="mx-auto flex size-13.5 items-center justify-center rounded-card bg-accent text-accent-ink">
            <LaraLogo className="" tamano={26} />
          </span>
          <div className="flex flex-col gap-1">
            <h1 className="m-0 text-login font-extrabold" id="titulo-login">
              Inicia sesión
            </h1>
            <p className="m-0 text-compact leading-normal text-text-2">
              Entra a Lara para ver tus finanzas y hablar con tu asistente.
            </p>
          </div>
          {error && (
            <div
              className="flex gap-2.5 rounded-inner border border-dashed border-border-strong bg-surface-hover p-3 text-left text-compact"
              role="alert"
            >
              <CircleHelp aria-hidden="true" className="mt-0.5 size-4.5 shrink-0" />
              <p className="m-0">
                <strong>No pude contactar a Keycloak.</strong>
                <br />
                <span className="text-text-2">{error}</span>
              </p>
            </div>
          )}
          <button
            aria-busy={redirigiendo}
            className={`flex min-h-12 items-center justify-center gap-2.5 rounded-button bg-accent px-4 text-body font-bold text-accent-ink transition-colors hover:bg-accent-hover disabled:cursor-progress disabled:opacity-75 ${claseFoco}`}
            disabled={comprobando || redirigiendo}
            onClick={onLogin}
            type="button"
          >
            {redirigiendo ? (
              <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:border-r-current motion-reduce:opacity-60" />
            ) : (
              <Send aria-hidden="true" className="size-4.5" />
            )}
            {textoBoton(redirigiendo, error)}
          </button>
          {comprobando && (
            <p className="m-0 text-compact text-text-2" role="status">
              Comprobando tu sesión…
            </p>
          )}
          <p className="m-0 flex items-center justify-center gap-1.5 text-label tracking-normal text-text-2">
            <CircleHelp aria-hidden="true" className="size-3.5 shrink-0" />
            No escribes tu contraseña aquí: la pide Keycloak.
          </p>
          <details className="text-left text-compact text-text-2">
            <summary className={`cursor-pointer py-3 font-semibold text-text ${claseFoco}`}>
              ¿Problemas para entrar?
            </summary>
            <p className="m-0">
              Si Keycloak no responde, enciende el laboratorio y recarga. Si tu cuenta no tiene permiso, pide
              acceso a quien administra Lara.
            </p>
          </details>
          <ul className="m-0 flex list-none flex-wrap justify-center gap-3 border-t border-border p-0 pt-3 font-mono text-label tracking-normal text-text-2">
            {datosLogin.map((dato) => (
              <li key={dato}>{dato}</li>
            ))}
          </ul>
          <div className="flex justify-center empty:hidden">
            <IndicadorMock activo={usarMocks} />
          </div>
        </section>
      </main>
    </div>
  );
}
