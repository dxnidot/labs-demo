import { lazy, Suspense, useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { PanelLeft, X } from "lucide-react";
import { Navigate, Route, Routes, useLocation, useNavigate } from "react-router";
import type { Usuario } from "../domain/Usuario";
import { IniciarSesion } from "../application/use-cases/IniciarSesion";
import { adaptadores, usarMocks } from "../infrastructure/composition";
import { DialogoApariencia } from "./apariencia/DialogoApariencia";
import { AvisoCarga, Esqueleto, EsqueletoTabla } from "./components/Esqueleto";
import { AccesoDenegado } from "./components/AccesoDenegado";
import { AccesoLara } from "./AccesoLara";
import { BarraFavoritos } from "./barra/BarraFavoritos";
import { BarraLateral } from "./barra/BarraLateral";
import { BarraOculta } from "./barra/BarraOculta";
import { BuscadorSecciones } from "./barra/BuscadorSecciones";
import { MenuUsuario } from "./barra/MenuUsuario";
import { crearNavegacion } from "./barra/navegacion";
import { PageLayout } from "./components/PageLayout";
import { LaraLogo } from "./components/LaraLogo";
import { IndicadorMock } from "./components/IndicadorMock";
import { claseFoco } from "./components/foco";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "../components/ui/sheet";
import { focoAplicable, type DestinoFocoBarra } from "./focoBarra";
import { PanelChat, type ModoChat } from "./chat/PanelChat";
import { ChatPage } from "./ChatPage";
import { FinanzasChatPanel } from "./FinanzasChatPanel";
import { FinanzasGastosPage } from "./FinanzasGastosPage";
import { FinanzasIngresosPage } from "./FinanzasIngresosPage";
import { FinanzasInversionesPage } from "./FinanzasInversionesPage";
import { FinanzasResumenPage } from "./FinanzasResumenPage";
import { FinanzasTarjetasPage } from "./FinanzasTarjetasPage";
import { InicioPage } from "./inicio/InicioPage";
import { LoginPage } from "./LoginPage";
import { CalendarioPage } from "./calendario/CalendarioPage";
import { DocumentosPage } from "./documentos/DocumentosPage";
import { SeccionPendientePage } from "./SeccionPendientePage";
import { ChatSessionsProvider } from "./useChatSessions";
import { useHasRole } from "./useHasRole";
import { tituloDeRuta, useTituloDocumento } from "./tituloDocumento";
import { useFocoDevuelto } from "./useFocoDevuelto";
import { useComandosChat } from "./useComandosChat";
import { PreferenciasUiProvider, usePreferenciasUi } from "./usePreferenciasUi";
import { useBarraMini, useChatSoloAbajo, useVistaEstrecha } from "./useVistaEstrecha";

const AgentesPage = lazy(() => import("./AgentesPage").then((m) => ({ default: m.AgentesPage })));
const EstadoLabPage = lazy(() =>
  import("./EstadoLabPage").then((m) => ({ default: m.EstadoLabPage })),
);

const iniciarSesion = new IniciarSesion(adaptadores.auth);
const idContenidoPrincipal = "contenido-principal";
const claseBotonBarra = `flex size-11 items-center justify-center rounded-pill hover:bg-surface-hover ${claseFoco}`;

/**
 * Autentica al usuario (login propio de Lara + Keycloak) y compone el shell con sus vistas.
 * @author Daniel
 * @since 2026-09-30
 * @modified Daniel Tovar 2026-09-30 Pantalla de login propia, sidebar de la maqueta y una ruta por vista.
 * @modified Daniel Tovar 2026-09-30 Shell sobre PageLayout, drawer de navegación bajo 980px, landmarks y carga diferida.
 * @modified Daniel Tovar 2026-10-01 Oculta del DOM las secciones AGENTES, IDENTIDAD y PERSONAL según los roles del usuario.
 * @modified Daniel Tovar 2026-10-02 Protege las rutas de esas secciones: sin el rol muestra AccesoDenegado.
 * @modified Daniel Tovar 2026-10-10 Renombra identificadores de Keycloak según ADR-0006.
 * @modified Daniel Tovar 2026-10-10 El shell usa PageLayout libre: sin el marco de 32/24/32 px alrededor de la barra lateral.
 * @modified Daniel Tovar 2026-10-10 Botón y diálogo "Apariencia" en el pie de la barra lateral.
 * @modified Daniel Tovar 2026-10-10 Skip link, contenido principal enfocable y título del documento por vista.
 * @modified Daniel Tovar 2026-10-10 Adaptadores desde el composition root e indicador MOCK.
 * @modified Daniel Tovar 2026-10-10 Esqueletos de carga y reintento en Recientes.
 * @modified Daniel Tovar 2026-10-10 Las rutas viejas de Trading MX y Trading USA redirigen a Inversiones.
 * @modified Daniel Tovar 2026-10-10 El foco al contraer/mostrar la barra ya no se pierde si un efecto viejo corre antes (carrera del montaje).
 * @modified Daniel Tovar 2026-10-11 UI-12: FINANZAS es su propia sección del sidebar (mismo patrón que LABORATORIO),
 * ya no un item plano de PERSONAL. Gastos fijos se muda ahí, Inversiones es un desplegable con MX/USA y el chat
 * de Finanzas pasa de panel deslizante a ruta propia.
 * @modified Daniel Tovar 2026-12-24 Estados de redirección y reintento del login.
 * @modified Daniel Tovar 2026-12-24 Barra lateral de la maqueta (propia, sin el Sidebar de shadcn), favoritos,
 * buscador y secciones Inicio, Calendario, Documentos y Contabilidad.
 * @modified Daniel Tovar 2026-12-24 La barra queda con las secciones de la maqueta; Agentes y Estado del lab
 * pasan al menú del nombre (administración) y el botón «Lara» abre el chat.
 * @modified Daniel Tovar 2026-12-24 Panel de chat acoplado, a pantalla completa u oculto.
 * @modified Daniel Tovar 2026-12-24 Órdenes de widgets, modo y color desde el chat.
 * @modified Daniel Tovar 2026-12-24 Pantalla Calendario.
 * @modified Daniel Tovar 2026-12-24 Pantalla Documentos.
 * @modified Daniel Tovar 2026-12-24 Pantalla Inicio, que pasa a ser la de entrada.
 * @modified Daniel Tovar 2026-11-03 Sidebar de shadcn/ui (grupos Conversación/Finanzas/Agente/Pruebas, siempre
 * visibles, colapsable a iconos). El drawer móvil, la trampa de foco y el riel manual los resuelve ahora el
 * propio componente Sidebar (Sheet de Radix); se borró esa lógica propia.
 */
export function AppShell() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [comprobando, setComprobando] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [redirigiendo, setRedirigiendo] = useState(false);
  const comprobacionFallo = useRef(false);

  useEffect(() => {
    // Si se vuelve desde Keycloak con "atrás", el navegador puede restaurar la página con el giro puesto.
    const alRestaurar = () => setRedirigiendo(false);
    window.addEventListener("pageshow", alRestaurar);
    return () => window.removeEventListener("pageshow", alRestaurar);
  }, []);

  useEffect(() => {
    let active = true;
    iniciarSesion
      .ejecutar()
      .then((autenticado) => {
        if (active) {
          setUsuario(autenticado);
        }
      })
      .catch(() => {
        if (active) {
          comprobacionFallo.current = true;
          setError("Revisa que el servicio esté encendido en localhost:8080 e inténtalo de nuevo.");
        }
      })
      .finally(() => {
        if (active) {
          setComprobando(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  function continuarConKeycloak() {
    // Sin comprobación inicial, keycloak-js no quedó listo: solo una recarga lo reintenta.
    if (comprobacionFallo.current) {
      window.location.reload();
      return;
    }
    setError(null);
    setRedirigiendo(true);
    iniciarSesion.login().catch(() => {
      setRedirigiendo(false);
      setError("No se pudo abrir su pantalla de acceso. Revisa que esté arriba en localhost:8080.");
    });
  }

  if (!usuario) {
    return (
      <LoginPage
        comprobando={comprobando}
        error={error}
        onLogin={continuarConKeycloak}
        redirigiendo={redirigiendo}
      />
    );
  }

  return (
    <ChatSessionsProvider userId={usuario.id}>
      <PreferenciasUiProvider>
        <AppShellLayout usuario={usuario} />
      </PreferenciasUiProvider>
    </ChatSessionsProvider>
  );
}

interface AppShellLayoutProps {
  usuario: Usuario;
}

function CargandoVista() {
  return (
    <div className="flex flex-col gap-6 p-4 sm:p-8">
      <AvisoCarga texto="Cargando vista…" />
      <div aria-hidden="true" className="flex flex-col gap-3">
        <Esqueleto className="h-7 w-1/3" />
        <Esqueleto className="h-4 w-1/2" />
      </div>
      <EsqueletoTabla />
    </div>
  );
}

function AppShellLayout({ usuario }: AppShellLayoutProps) {
  const { pathname } = useLocation();
  const estrecha = useVistaEstrecha();
  const mini = useBarraMini();
  const chatSoloAbajo = useChatSoloAbajo();
  const navigate = useNavigate();
  const { preferencias, cambiar } = usePreferenciasUi();
  const { favoritos, barraOculta, chat } = preferencias;
  const [error, setError] = useState<string | null>(null);
  const [aparienciaAbierta, setAparienciaAbierta] = useState(false);
  const [menuMovil, setMenuMovil] = useState(false);
  const [buscando, setBuscando] = useState(false);
  const [destinoFoco, setDestinoFoco] = useState<DestinoFocoBarra | null>(null);
  useTituloDocumento(tituloDeRuta(pathname));
  const puedeVerAgentes = useHasRole(usuario, ["ver_agentes", "admin"]);
  const puedeVerFinanzas = useHasRole(usuario, ["ver-finanzas", "admin"]);
  const esAdmin = useHasRole(usuario, ["admin"]);

  const contenidoPrincipal = useRef<HTMLElement | null>(null);
  const botonUsuario = useRef<HTMLButtonElement | null>(null);
  const botonMenuMovil = useRef<HTMLButtonElement | null>(null);
  const botonOcultar = useRef<HTMLButtonElement | null>(null);
  const aparienciaEstabaAbierta = useRef(false);
  const ultimaVista = useRef<string | null>(null);
  const botonLara = useRef<HTMLButtonElement | null>(null);
  const enfocarAccesoLara = useRef(false);
  const [recargaFinanzas, setRecargaFinanzas] = useState(0);
  const [borrador, setBorrador] = useState<{ texto: string }>();
  const focoMenuMovil = useFocoDevuelto(() => botonMenuMovil.current);

  useEffect(() => {
    // El foco vuelve al botón de usuario (su trigger) al cerrar el diálogo; si vivía en el menú
    // desplegable, ya desmontado, vuelve al botón que abre ese menú.
    if (aparienciaEstabaAbierta.current && !aparienciaAbierta) {
      (botonUsuario.current ?? botonMenuMovil.current)?.focus();
    }
    aparienciaEstabaAbierta.current = aparienciaAbierta;
  }, [aparienciaAbierta]);

  useEffect(() => {
    if (focoAplicable(destinoFoco, !barraOculta) === "contraer") {
      botonOcultar.current?.focus();
      setDestinoFoco(null);
    }
  }, [destinoFoco, barraOculta]);

  useEffect(() => {
    const alTeclear = (evento: KeyboardEvent) => {
      if (evento.key.toLowerCase() === "k" && (evento.metaKey || evento.ctrlKey)) {
        evento.preventDefault();
        setBuscando(true);
      }
    };
    window.addEventListener("keydown", alTeclear);
    return () => window.removeEventListener("keydown", alTeclear);
  }, []);

  const focoEntregado = useCallback(() => setDestinoFoco(null), []);

  async function cerrarSesion() {
    try {
      await adaptadores.auth.logout();
    } catch (reason: unknown) {
      setError(reason instanceof Error ? reason.message : "No se pudo cerrar sesión.");
    }
  }

  function abrirConfiguracion() {
    focoMenuMovil.omitir();
    setMenuMovil(false);
    setAparienciaAbierta(true);
  }

  function buscar() {
    setMenuMovil(false);
    setBuscando(true);
  }

  const ejecutarComando = useComandosChat(puedeVerFinanzas);
  const enChat = pathname === "/chat" || (pathname === "/finanzas/chat" && puedeVerFinanzas);
  const chatDeFinanzas = puedeVerFinanzas && pathname.startsWith("/finanzas/");
  const rutaDelChat = chatDeFinanzas ? "/finanzas/chat" : "/chat";

  function modoDelChat(): ModoChat {
    if (enChat) {
      return "completo";
    }
    if (estrecha || !chat.visible) {
      return "oculto";
    }
    return chatSoloAbajo ? "abajo" : chat.posicion;
  }
  const modoChat = modoDelChat();

  // Cada chat se monta la primera vez que se muestra y ya no se desmonta: así no se corta una respuesta.
  const [montados, setMontados] = useState({ orquestador: false, finanzas: false });
  const visible = modoChat === "oculto" ? null : chatDeFinanzas ? "finanzas" : "orquestador";
  if (visible && !montados[visible]) {
    setMontados({ ...montados, [visible]: true });
  }

  useEffect(() => {
    if (!enChat) {
      ultimaVista.current = pathname;
    }
  }, [enChat, pathname]);

  function cambiarChat(cambios: Partial<typeof chat>) {
    cambiar({ chat: { ...chat, ...cambios } });
  }

  function salirDePantallaCompleta() {
    navigate(ultimaVista.current ?? (chatDeFinanzas ? "/finanzas/resumen" : "/inicio"));
  }

  function ocultarChat() {
    cambiarChat({ visible: false });
    enfocarAccesoLara.current = true;
    if (enChat) {
      salirDePantallaCompleta();
    }
  }

  function abrirChat() {
    // En pantallas estrechas no hay panel acoplado: se abre a pantalla completa.
    if (estrecha) {
      navigate(rutaDelChat);
      return;
    }
    cambiarChat({ visible: true });
  }

  useEffect(() => {
    if (enfocarAccesoLara.current && modoChat === "oculto") {
      botonLara.current?.focus();
      enfocarAccesoLara.current = false;
    }
  }, [modoChat]);

  /** Abre el chat con la pregunta empezada; no envía nada por su cuenta. */
  function preguntarPorDocumento(nombre: string) {
    setBorrador({ texto: `Sobre el documento «${nombre}»: ` });
    abrirChat();
  }

  function alternarBarra(oculta: boolean) {
    cambiar({ barraOculta: oculta });
    setDestinoFoco(oculta ? "mostrar" : "contraer");
  }

  const { barra: secciones, administracion, destinos } = crearNavegacion({
    admin: esAdmin,
    agentes: puedeVerAgentes,
    finanzas: puedeVerFinanzas,
  });
  const favoritas = secciones.filter((seccion) => seccion.favorito && favoritos.includes(seccion.favorito));
  const enFavoritos = favoritas.length > 0 ? [secciones[0], ...favoritas] : [];

  function barra(soloIconos: boolean, control: ReactNode) {
    return (
      <BarraLateral
        control={control}
        favoritos={favoritos}
        menu={
          <MenuUsuario
            administracion={administracion}
            botonRef={botonUsuario}
            mini={soloIconos}
            onAbrirConfiguracion={abrirConfiguracion}
            onCerrarSesion={() => void cerrarSesion()}
            onNavegar={() => setMenuMovil(false)}
            usuario={usuario}
          />
        }
        mini={soloIconos}
        onAlternarFavorito={(seccion) =>
          cambiar({
            favoritos: favoritos.includes(seccion)
              ? favoritos.filter((favorito) => favorito !== seccion)
              : [...favoritos, seccion],
          })
        }
        onBuscar={buscar}
        onNavegar={() => setMenuMovil(false)}
        secciones={secciones}
      />
    );
  }

  function botonBarra(etiqueta: string, onClick: () => void, ref?: typeof botonOcultar) {
    return (
      <button aria-label={etiqueta} className={claseBotonBarra} onClick={onClick} ref={ref} type="button">
        <PanelLeft aria-hidden="true" className="size-4.5" strokeWidth={1.9} />
      </button>
    );
  }

  function barraEscritorio() {
    if (barraOculta) {
      return (
        <BarraOculta
          enfocar={destinoFoco === "mostrar"}
          onEnfocado={focoEntregado}
          onFijar={() => alternarBarra(false)}
        >
          {barra(false, botonBarra("Fijar barra lateral", () => alternarBarra(false)))}
        </BarraOculta>
      );
    }
    return (
      <aside
        aria-label="Barra lateral"
        className={`relative z-20 flex shrink-0 border-r border-border transition-all duration-200 ${mini ? "w-17" : "w-49"}`}
        role="complementary"
      >
        {barra(mini, botonBarra("Ocultar barra lateral", () => alternarBarra(true), botonOcultar))}
      </aside>
    );
  }

  const barraSuperior = estrecha && (
    <header className="flex h-14 items-center gap-3 border-b border-border px-2">
      <button
        aria-expanded={menuMovil}
        aria-label="Abrir navegación"
        className={claseBotonBarra}
        onClick={(evento) => {
          // Safari no enfoca los botones al hacer clic y el menú necesita saber quién lo abrió.
          evento.currentTarget.focus();
          setMenuMovil(true);
        }}
        ref={botonMenuMovil}
        type="button"
      >
        <PanelLeft aria-hidden="true" className="size-4.5" strokeWidth={1.9} />
      </button>
      <LaraLogo />
      <span className="text-brand font-extrabold">Lara</span>
      <IndicadorMock activo={usarMocks} />
    </header>
  );

  const protegido = (permitido: boolean, elemento: ReactNode) =>
    permitido ? elemento : <AccesoDenegado />;

  return (
    <PageLayout
      cabecera={barraSuperior || undefined}
      className="fondo-lara h-dvh font-sans text-text"
      desplazable={false}
      libre
    >
      <a
        className="sr-only z-50 rounded-button bg-accent px-4 py-2 text-sm font-medium text-accent-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:inline-flex focus:min-h-11 focus:items-center"
        href={`#${idContenidoPrincipal}`}
        onClick={(event) => {
          event.preventDefault();
          contenidoPrincipal.current?.focus();
        }}
      >
        Saltar al contenido principal
      </a>
      <div className="relative flex min-h-0 min-w-0 flex-1">
        {estrecha ? (
          <Sheet onOpenChange={setMenuMovil} open={menuMovil}>
            <SheetContent
              {...focoMenuMovil.propiedades}
              aria-modal="true"
              className="w-72 gap-0 bg-surface p-0 text-text"
              showCloseButton={false}
              side="left"
            >
              <SheetTitle className="sr-only">Navegación</SheetTitle>
              <SheetDescription className="sr-only">Barra lateral de navegación.</SheetDescription>
              {barra(
                false,
                <button
                  aria-label="Cerrar navegación"
                  className={claseBotonBarra}
                  onClick={() => setMenuMovil(false)}
                  type="button"
                >
                  <X aria-hidden="true" className="size-4.5" />
                </button>,
              )}
            </SheetContent>
          </Sheet>
        ) : (
          barraEscritorio()
        )}

          <div className={`flex min-h-0 min-w-0 flex-1 flex-col ${barraOculta && !estrecha ? "pl-14" : ""}`}>
            <main
              className={`flex min-h-0 min-w-0 flex-1 outline-none ${modoChat === "derecha" ? "" : "flex-col"}`}
              id={idContenidoPrincipal}
              ref={contenidoPrincipal}
              tabIndex={-1}
            >
              <div
                className={`flex min-h-0 flex-1 flex-col ${modoChat === "derecha" ? "min-w-80" : "min-w-0"}`}
                data-slot="vista"
                hidden={modoChat === "completo"}
                key={recargaFinanzas}
              >
                {error && (
                  <p className="m-0 shrink-0 border-b border-border bg-surface-active px-4 py-3 text-sm text-danger sm:px-6" role="alert">
                    {error}
                  </p>
                )}
            <Suspense fallback={<CargandoVista />}>
              <Routes>
                <Route path="/" element={<Navigate replace to="/inicio" />} />
                <Route
                    path="/inicio"
                    element={<InicioPage nombre={usuario.nombre ?? usuario.username} puedeVerFinanzas={puedeVerFinanzas} />}
                  />
                <Route path="/calendario" element={protegido(puedeVerFinanzas, <CalendarioPage />)} />
                  <Route path="/documentos" element={protegido(puedeVerFinanzas, <DocumentosPage onPreguntar={preguntarPorDocumento} />)} />
                  {["Contabilidad"].map((titulo) => (
                  <Route
                    element={protegido(puedeVerFinanzas, <SeccionPendientePage key={titulo} titulo={titulo} />)}
                    key={titulo}
                    path={`/${titulo.toLowerCase()}`}
                  />
                ))}
                <Route path="/chat" element={null} />
                <Route path="/estado" element={<EstadoLabPage />} />
                <Route path="/agentes" element={protegido(puedeVerAgentes, <AgentesPage />)} />
                <Route
                  path="/finanzas"
                  element={protegido(puedeVerFinanzas, <Navigate replace to="/finanzas/resumen" />)}
                />
                <Route
                  path="/finanzas/resumen"
                  element={protegido(puedeVerFinanzas, <FinanzasResumenPage />)}
                />
                <Route
                  path="/finanzas/chat"
                  element={protegido(puedeVerFinanzas, null)}
                />
                <Route
                  path="/finanzas/gastos"
                  element={protegido(puedeVerFinanzas, <FinanzasGastosPage />)}
                />
                <Route
                  path="/finanzas/ingresos"
                  element={protegido(puedeVerFinanzas, <FinanzasIngresosPage />)}
                />
                <Route
                  path="/finanzas/tarjetas"
                  element={protegido(puedeVerFinanzas, <FinanzasTarjetasPage />)}
                />
                <Route
                  path="/finanzas/inversiones"
                  element={protegido(puedeVerFinanzas, <Navigate replace to="/finanzas/inversiones/mx" />)}
                />
                <Route
                  path="/finanzas/inversiones/mx"
                  element={protegido(puedeVerFinanzas, <FinanzasInversionesPage cuenta="mx" />)}
                />
                <Route
                  path="/finanzas/inversiones/usa"
                  element={protegido(puedeVerFinanzas, <FinanzasInversionesPage cuenta="usa" />)}
                />
                {/* Rutas viejas: Finanzas con pestañas, inversiones por ?mercado= y Pagos como pestaña. */}
                <Route
                  path="/finanzas/pagos"
                  element={protegido(puedeVerFinanzas, <Navigate replace to="/finanzas/tarjetas" />)}
                />
                <Route
                  path="/finanzas/trading-mx"
                  element={protegido(puedeVerFinanzas, <Navigate replace to="/finanzas/inversiones/mx" />)}
                />
                <Route
                  path="/finanzas/trading-usa"
                  element={protegido(puedeVerFinanzas, <Navigate replace to="/finanzas/inversiones/usa" />)}
                />
                <Route
                  path="/finanzas/*"
                  element={protegido(puedeVerFinanzas, <Navigate replace to="/finanzas/resumen" />)}
                />
                <Route path="*" element={<Navigate replace to="/inicio" />} />
              </Routes>
            </Suspense>
              </div>
              <PanelChat
                modo={modoChat}
                movible={!chatSoloAbajo}
                onCambiar={cambiarChat}
                onOcultar={ocultarChat}
                onPantallaCompleta={() => navigate(rutaDelChat)}
                onSalirPantallaCompleta={salirDePantallaCompleta}
                preferencias={chat}
              >
                {montados.orquestador && (
                  <div className="flex min-h-0 flex-1 flex-col" hidden={chatDeFinanzas}>
                    <ChatPage acoplado={modoChat !== "completo"} borrador={borrador} onComando={ejecutarComando} usuario={usuario} />
                  </div>
                )}
                {montados.finanzas && (
                  <div className="flex min-h-0 flex-1 flex-col" hidden={!chatDeFinanzas}>
                    <FinanzasChatPanel
                      finanzas={adaptadores.finanzas}
                      onComando={ejecutarComando}
                      onImportConfirmed={() => setRecargaFinanzas((n) => n + 1)}
                    />
                  </div>
                )}
              </PanelChat>
            </main>
            <div className="flex shrink-0 items-center justify-end gap-2 px-3 empty:hidden">
              {enFavoritos.length > 0 && modoChat !== "completo" && <BarraFavoritos secciones={enFavoritos} />}
              {modoChat === "oculto" && <AccesoLara botonRef={botonLara} onAbrir={abrirChat} />}
            </div>
          </div>
        </div>
      <BuscadorSecciones
        abierto={buscando}
        focoAlternativo={() => botonMenuMovil.current}
        destinos={destinos}
        onCerrar={() => setBuscando(false)}
      />
      {aparienciaAbierta && <DialogoApariencia onCerrar={() => setAparienciaAbierta(false)} />}
    </PageLayout>
  );
}
