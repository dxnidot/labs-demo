// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router";
import type { MenuOpcion } from "../domain/MenuOpcion";
import { preferenciasUiPorDefecto } from "../domain/PreferenciasUi";
import type { Usuario } from "../domain/Usuario";
import { adaptadores } from "../infrastructure/composition";
import { AppShell } from "./AppShell";

const usuario: Usuario = {
  id: "usuario-1",
  username: "ana",
  roles: [
    "offline_access",
    "uma_authorization",
    "default-roles-lab",
    "ver_agentes",
    "ver_identidad",
    "ver-finanzas",
  ],
  kcMenuRoles: ["ver-menu"],
};
const usuarioSinRolesPrivilegiados: Usuario = {
  id: "usuario-2",
  username: "beto",
  roles: ["offline_access", "uma_authorization", "default-roles-lab"],
  kcMenuRoles: [],
};
const menu: MenuOpcion[] = [
  { clave: "reportes", titulo: "Reportes", ruta: "/reportes", acciones: ["consultar", "exportar"] },
];
const claims = {
  iss: "http://localhost:8080/realms/lab",
  azp: "lara-web",
  preferred_username: "ana",
};
const tokenCrudo = "token-crudo-secreto";

const auth = vi.hoisted(() => ({
  init: vi.fn(),
  login: vi.fn(),
  logout: vi.fn(),
  claimsToken: vi.fn(),
  updateToken: vi.fn(),
}));

vi.mock("../infrastructure/adapters/KeycloakAuthAdapter", () => ({
  keycloakAuthAdapter: auth,
}));

beforeEach(() => {
  auth.init.mockResolvedValue(usuario);
  auth.login.mockResolvedValue(undefined);
  auth.logout.mockResolvedValue(undefined);
  auth.claimsToken.mockReturnValue(claims);
  auth.updateToken.mockResolvedValue(tokenCrudo);
});

afterEach(async () => {
  cleanup();
  await adaptadores.preferenciasUi.guardar(preferenciasUiPorDefecto);
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
  vi.clearAllMocks();
});

function montar(ruta: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <AppShell />
    </MemoryRouter>,
  );
}

const administradora: Usuario = { ...usuario, roles: [...usuario.roles, "admin"] };

// Pantallas de Finanzas: se llega por las pestañas; la barra solo tiene la sección.
const pestanasFinanzas = [
  { ruta: "/finanzas/resumen", enlace: "Resumen" },
  { ruta: "/finanzas/gastos", enlace: "Gastos" },
  { ruta: "/finanzas/ingresos", enlace: "Ingresos" },
  { ruta: "/finanzas/tarjetas", enlace: "Tarjetas y pagos" },
  { ruta: "/finanzas/inversiones/mx", enlace: "Inversiones" },
  { ruta: "/finanzas/inversiones/usa", enlace: "Inversiones" },
];

const entradasAdministracion = [
  { enlace: "Agentes", titulo: "Agentes" },
  { enlace: "Estado del lab", titulo: "Estado del lab" },
];

function seccionesDeBarra() {
  const barra = screen.getByRole("navigation", { name: "Principal" });
  return within(barra).getAllByRole("link").map((enlace) => enlace.textContent);
}

function abrirMenuUsuario() {
  fireEvent.click(screen.getByRole("button", { name: "Menú de ana" }));
}

describe("login", () => {
  it("sin sesión muestra el login y el botón llama a login()", async () => {
    auth.init.mockResolvedValue(null);
    prepararFetch();

    montar("/chat");

    const boton = await screen.findByRole("button", { name: "Continuar con Keycloak" });
    await waitFor(() => expect((boton as HTMLButtonElement).disabled).toBe(false));
    expect(screen.getByRole("heading", { name: "Inicia sesión" })).toBeTruthy();
    expect(screen.queryByRole("link", { name: "Agentes" })).toBeNull();
    expect(screen.queryByLabelText(/contraseña/i)).toBeNull();

    fireEvent.click(boton);

    expect(auth.login).toHaveBeenCalledTimes(1);
  });

  it("si Keycloak no responde muestra el login con un mensaje accesible", async () => {
    auth.init.mockRejectedValue(new Error("sin red"));
    prepararFetch();

    montar("/chat");

    const alerta = await screen.findByRole("alert");
    expect(alerta.textContent).toContain("Keycloak");
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeTruthy();
  });

  it("con sesión muestra el shell y cerrar sesión llama a logout", async () => {
    prepararFetch();

    montar("/chat");

    expect(await screen.findByRole("heading", { name: "Hola, ana. ¿En qué te ayudo?" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Continuar con Keycloak" })).toBeNull();

    abrirMenuUsuario();
    fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));

    expect(auth.logout).toHaveBeenCalledTimes(1);
  });

  it("Configuración (menú de usuario) abre el diálogo y al cerrarlo devuelve el foco al botón de usuario", async () => {
    prepararFetch();

    montar("/chat");

    const botonUsuario = await screen.findByRole("button", { name: "Menú de ana" });
    abrirMenuUsuario();
    fireEvent.click(screen.getByRole("button", { name: "Configuración" }));
    expect(screen.getByRole("dialog", { name: "Apariencia" })).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Apariencia" })).toBeNull());
    expect(document.activeElement).toBe(botonUsuario);
  });
});

describe("estados de carga y error con reintento", () => {
  it("Estado del lab muestra esqueletos con aviso mientras comprueba los servicios", async () => {
    prepararFetch();
    vi.stubGlobal("fetch", vi.fn(() => new Promise<Response>(() => {})));

    montar("/estado");

    expect(await screen.findByText("Comprobando servicios…")).toBeTruthy();
    expect(document.querySelectorAll("main .animate-pulse").length).toBeGreaterThan(0);
  });

  it("Chats anteriores: si falla el historial ofrece Reintentar y lo recupera", async () => {
    let llamadas = 0;
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        if (String(input).endsWith("/sessions")) {
          llamadas += 1;
          return llamadas === 1
            ? new Response("", { status: 500 })
            : new Response(JSON.stringify([{ id: "a1", lastUpdateTime: 1_790_000_000, state: { titulo: "Chat recuperado" } }]), { status: 200 });
        }
        return new Response("[]", { status: 200 });
      }),
    );

    montar("/chat");

    fireEvent.click(await screen.findByRole("button", { name: "Chats anteriores" }));
    const nav = await screen.findByRole("navigation", { name: "Historial de chats" });
    expect(await within(nav).findByRole("alert")).toBeTruthy();
    fireEvent.click(within(nav).getByRole("button", { name: "Reintentar" }));

    expect(await within(nav).findByText("Chat recuperado")).toBeTruthy();
  });
});

describe("accesibilidad del shell", () => {
  it("el skip link es lo primero que se alcanza con Tab y manda el foco al contenido principal", async () => {
    prepararFetch();

    montar("/estado");

    const salto = await screen.findByRole("link", { name: "Saltar al contenido principal" });
    expect(salto.getAttribute("href")).toBe("#contenido-principal");
    fireEvent.click(salto);
    const principal = screen.getByRole("main");
    expect(principal.id).toBe("contenido-principal");
    expect(document.activeElement).toBe(principal);
  });

  it.each([
    ["/estado", "Estado del lab · Lara"],
    ["/agentes", "Agentes · Lara"],
    ["/finanzas/tarjetas", "Finanzas · Tarjetas y pagos · Lara"],
    ["/chat", "Chat · Lara"],
  ])("el título del documento de %s es %s", async (ruta, titulo) => {
    prepararFetch();

    montar(ruta);

    await waitFor(() => expect(document.title).toBe(titulo));
  });

  it("el login tiene su propio título", async () => {
    auth.init.mockResolvedValue(null);
    prepararFetch();

    montar("/chat");

    await screen.findByRole("button", { name: "Continuar con Keycloak" });
    expect(document.title).toBe("Iniciar sesión · Lara");
  });

});

describe("aviso de ADR-0007 junto al campo del chat", () => {
  function descripcionDe(campo: HTMLElement): string {
    const id = campo.getAttribute("aria-describedby");
    return (id && document.getElementById(id)?.textContent) || "";
  }

  it("el chat nuevo lo muestra enlazado al campo de mensaje, sin botón de cerrar y sin localStorage", async () => {
    prepararFetch();
    localStorage.clear();

    montar("/chat");

    const campo = await screen.findByRole("textbox", { name: "Mensaje para Lara" });
    expect(descripcionDe(campo)).toContain("se envía al proveedor del modelo");
    expect(screen.queryByRole("button", { name: /cerrar aviso|descartar/i })).toBeNull();
    expect(localStorage.length).toBe(0);
  });

  it("el asistente de Finanzas también lo muestra junto a su campo", async () => {
    prepararFetch();

    montar("/finanzas/chat");

    const campo = await screen.findByRole("textbox", { name: "Mensaje para el asistente de finanzas" });
    expect(descripcionDe(campo)).toContain("No incluyas datos reales");
  });
});

describe("sidebar y rutas", () => {
  it.each(["/", "/ruta-desconocida"])("redirige %s a /inicio", async (ruta) => {
    prepararFetch();

    montar(ruta);

    expect(await screen.findByRole("heading", { name: "Hola, ana", level: 1 })).toBeTruthy();
  });

  it.each(pestanasFinanzas)("Finanzas: $ruta marca su pestaña y la sección de la barra", async (vista) => {
    prepararFetch();

    montar(vista.ruta);

    const pestanas = await screen.findByRole("navigation", { name: "Secciones de Finanzas" });
    expect(within(pestanas).getByRole("link", { name: vista.enlace }).getAttribute("aria-current")).toBe("page");
    const seccion = within(screen.getByRole("navigation", { name: "Principal" })).getByRole("link", {
      name: "Finanzas",
    });
    expect(seccion.getAttribute("aria-current")).toBe(vista.ruta === "/finanzas/resumen" ? "page" : "true");
  });

  it("Finanzas: las pestañas navegan entre sus pantallas", async () => {
    prepararFetch();

    montar("/finanzas/resumen");
    const pestanas = await screen.findByRole("navigation", { name: "Secciones de Finanzas" });
    fireEvent.click(within(pestanas).getByRole("link", { name: "Inversiones" }));

    expect(await screen.findByRole("heading", { name: "Aún no hay portafolio de la cuenta MX" })).toBeTruthy();
    expect(screen.getByRole("link", { name: "MX · MXN" }).getAttribute("aria-current")).toBe("page");
  });

  it.each(entradasAdministracion)(
    "administración: $enlace se abre desde el menú del nombre",
    async (entrada) => {
      auth.init.mockResolvedValue(administradora);
      prepararFetch();

      montar("/chat");
      await screen.findByRole("button", { name: "Menú de ana" });
      abrirMenuUsuario();
      fireEvent.click(screen.getByRole("link", { name: entrada.enlace }));

      expect(await screen.findByRole("heading", { name: entrada.titulo, level: 1 })).toBeTruthy();
      expect(screen.queryByRole("dialog", { name: "Menú de usuario" })).toBeNull();
    },
  );

  it("sin rol de administrador el menú del nombre no ofrece Agentes ni Estado del lab", async () => {
    prepararFetch();

    montar("/chat");
    await screen.findByRole("button", { name: "Menú de ana" });
    abrirMenuUsuario();

    for (const { enlace } of entradasAdministracion) {
      expect(screen.queryByRole("link", { name: enlace })).toBeNull();
    }
  });

  it("el menú del nombre trae correo, modo, color, ayuda y sesión; Escape lo cierra y devuelve el foco", async () => {
    prepararFetch();

    montar("/chat");
    const boton = await screen.findByRole("button", { name: "Menú de ana" });
    expect(boton.getAttribute("aria-expanded")).toBe("false");
    abrirMenuUsuario();

    const menu = screen.getByRole("dialog", { name: "Menú de usuario" });
    expect(boton.getAttribute("aria-expanded")).toBe("true");
    for (const nombre of ["Claro", "Oscuro", "Sistema", "Configuración", "Cerrar sesión"]) {
      expect(within(menu).getByRole("button", { name: nombre })).toBeTruthy();
    }
    expect(within(menu).getByText("Grafito")).toBeTruthy();
    expect(within(menu).getByText("Ayuda")).toBeTruthy();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => expect(screen.queryByRole("dialog", { name: "Menú de usuario" })).toBeNull());
    await waitFor(() => expect(document.activeElement).toBe(boton));
  });

  it("la barra tiene solo las secciones de la maqueta", async () => {
    prepararFetch([], menu);

    montar("/chat");
    await screen.findByRole("heading", { name: /Hola, ana/ });

    expect(seccionesDeBarra()).toEqual(["Inicio", "Finanzas", "Calendario", "Documentos", "Contabilidad"]);
  });

  it("la barra inferior solo aparece cuando hay un favorito", async () => {
    prepararFetch();

    montar("/calendario");
    const estrella = await screen.findByRole("button", { name: "Favorito: Finanzas" });
    expect(screen.queryByRole("navigation", { name: "Favoritos" })).toBeNull();

    fireEvent.click(estrella);

    expect(estrella.getAttribute("aria-pressed")).toBe("true");
    const barraInferior = screen.getByRole("navigation", { name: "Favoritos" });
    expect(within(barraInferior).getByRole("link", { name: "Inicio" })).toBeTruthy();
    expect(within(barraInferior).getByRole("link", { name: "Finanzas" })).toBeTruthy();

    fireEvent.click(estrella);

    expect(screen.queryByRole("navigation", { name: "Favoritos" })).toBeNull();
  });

  it("la barra oculta se asoma con el puntero o el foco y Escape la cierra", async () => {
    prepararFetch();
    await adaptadores.preferenciasUi.guardar({ ...preferenciasUiPorDefecto, barraOculta: true });

    montar("/chat");
    const mostrar = await screen.findByRole("button", { name: "Mostrar barra lateral" });
    expect(screen.queryByRole("link", { name: "Calendario" })).toBeNull();

    fireEvent.pointerEnter(mostrar.parentElement?.parentElement as HTMLElement);
    expect(screen.getByRole("link", { name: "Calendario" })).toBeTruthy();
    fireEvent.pointerLeave(mostrar.parentElement?.parentElement as HTMLElement);
    expect(screen.queryByRole("link", { name: "Calendario" })).toBeNull();

    fireEvent.focus(mostrar);
    const enlace = screen.getByRole("link", { name: "Calendario" });
    enlace.focus();
    fireEvent.keyDown(enlace, { key: "Escape" });

    expect(screen.queryByRole("link", { name: "Calendario" })).toBeNull();
    expect(document.activeElement).toBe(mostrar);
  });

  it("⌘K abre el buscador, filtra sin acentos ni mayúsculas y Enter abre el primer resultado", async () => {
    prepararFetch();

    montar("/chat");
    await screen.findByRole("heading", { name: /Hola, ana/ });
    fireEvent.keyDown(window, { key: "k", metaKey: true });

    const dialogo = screen.getByRole("dialog", { name: "Buscar" });
    const campo = within(dialogo).getByRole("searchbox", { name: "Buscar sección" });
    fireEvent.change(campo, { target: { value: "CALENDÁ" } });
    expect(within(dialogo).getAllByRole("link")).toHaveLength(1);
    fireEvent.submit(campo.closest("form") as HTMLFormElement);

    expect(await screen.findByRole("heading", { name: "Calendario", level: 1 })).toBeTruthy();
    expect(screen.queryByRole("dialog", { name: "Buscar" })).toBeNull();
  });

  it("por debajo de 900px la barra queda en íconos con nombre accesible", async () => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((consulta: string) => ({
        matches: consulta.includes("56.25rem"),
        media: consulta,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    prepararFetch();

    montar("/finanzas/resumen");

    const barra = await screen.findByRole("navigation", { name: "Principal" });
    expect(within(barra).getByRole("link", { name: "Finanzas" }).textContent).toBe("");
    expect(screen.queryByRole("button", { name: "Ocultar barra lateral" })).toBeNull();
  });

  it("Nuevo chat deja la conversación abierta y vuelve al saludo", async () => {
    prepararFetch([{ id: "s1", lastUpdateTime: 2, state: { titulo: "Conversación previa" } }]);

    montar("/chat");
    fireEvent.click(await screen.findByRole("button", { name: "Chats anteriores" }));
    fireEvent.click(await screen.findByRole("button", { name: "Conversación previa" }));
    await waitFor(() => expect(screen.queryByRole("heading", { name: /Hola, ana/ })).toBeNull());

    fireEvent.click(screen.getByRole("button", { name: "Nuevo chat" }));

    expect(await screen.findByRole("heading", { name: /Hola, ana/ })).toBeTruthy();
  });

  it.each(["/finanzas", "/finanzas/inexistente"])(
    "redirige %s a /finanzas/resumen y marca activo Resumen",
    async (ruta) => {
      prepararFetch();

      montar(ruta);

      expect(await screen.findByRole("heading", { name: "Finanzas", level: 1 })).toBeTruthy();
      expect(screen.getByRole("link", { name: "Resumen" }).getAttribute("aria-current")).toBe("page");
    },
  );

  it("redirige /finanzas/pagos a /finanzas/tarjetas", async () => {
    prepararFetch();

    montar("/finanzas/pagos");

    await screen.findByRole("heading", { name: "Finanzas", level: 1 });
    await waitFor(() =>
      expect(screen.getByRole("link", { name: "Tarjetas y pagos" }).getAttribute("aria-current")).toBe(
        "page",
      ),
    );
    expect(screen.queryByRole("link", { name: "Pagos" })).toBeNull();
  });

  it("las rutas viejas Trading MX y Trading USA redirigen a Inversiones con su cuenta", async () => {
    prepararFetch();

    montar("/finanzas/trading-mx");

    expect(
      await screen.findByRole("heading", { name: "Aún no hay portafolio de la cuenta MX" }),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "MX · MXN" }).getAttribute("aria-current")).toBe("page");
    cleanup();

    prepararFetch();
    montar("/finanzas/trading-usa");

    expect(
      await screen.findByRole("heading", { name: "Aún no hay portafolio de la cuenta USA" }),
    ).toBeTruthy();
    expect(screen.getByRole("link", { name: "USA · USD" }).getAttribute("aria-current")).toBe("page");
    await waitFor(() => expect(document.title).toBe("Finanzas · Inversiones · Lara"));
  });

  it("sin ver_agentes ni ver-finanzas no renderiza esas secciones en el DOM", async () => {
    auth.init.mockResolvedValue(usuarioSinRolesPrivilegiados);
    prepararFetch();

    montar("/chat");

    expect(await screen.findByRole("heading", { name: /Hola, beto/ })).toBeTruthy();
    expect(seccionesDeBarra()).toEqual(["Inicio"]);
    for (const enlace of ["Agentes", "Estado del lab"]) {
      expect(screen.queryByRole("link", { name: enlace })).toBeNull();
    }
  });

  it.each(["/agentes", "/finanzas/resumen"])(
    "sin el rol requerido, entrar por URL a %s muestra Acceso denegado en vez de la vista",
    async (ruta) => {
      auth.init.mockResolvedValue(usuarioSinRolesPrivilegiados);
      prepararFetch();

      montar(ruta);

      expect(await screen.findByText("No tienes permiso para ver esta sección.")).toBeTruthy();
      expect(screen.queryByRole("heading", { name: "Agentes" })).toBeNull();
      expect(screen.queryByRole("heading", { name: "Finanzas" })).toBeNull();
    },
  );

  it("Chats anteriores no lista las sesiones creadas desde el panel de finanzas", async () => {
    prepararFetch([
      { id: "s1", lastUpdateTime: 2, state: { titulo: "Conversación normal" } },
      { id: "s2", lastUpdateTime: 3, state: { titulo: "Gasto del panel", origen: "finanzas" } },
    ]);

    montar("/chat");

    fireEvent.click(await screen.findByRole("button", { name: "Chats anteriores" }));
    const historial = await screen.findByRole("navigation", { name: "Historial de chats" });
    expect(await within(historial).findByText("Conversación normal")).toBeTruthy();
    expect(within(historial).queryByText("Gasto del panel")).toBeNull();
  });
});

describe("pantallas con datos", () => {
  it.each([
    "/estado",
    "/agentes",
    "/finanzas/resumen",
  ])("%s no muestra claves del backlog ni 'Pendiente:' al usuario", async (ruta) => {
    prepararFetch();

    montar(ruta);

    await screen.findByRole("heading", { level: 1 });
    await waitFor(() => expect(screen.queryByText(/^(Cargando|Comprobando)/)).toBeNull());
    const texto = document.querySelector("main")?.textContent ?? "";
    expect(texto).not.toMatch(/\b(?:AG|UI|EXT|FIN|BPM|KC|FE|QA|OBS)-\d{2}\b/);
    expect(texto).not.toMatch(/Pendiente:|Sin datos todavía/);
  });

  it("Estado del lab muestra un servicio arriba y otro sin respuesta", async () => {
    prepararFetch();
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input);
        if (url === "/salud/keycloak") {
          return new Response("{}", { status: 200 });
        }
        if (url.endsWith("/sessions")) {
          return new Response("[]", { status: 200 });
        }
        throw new Error("sin conexión");
      }),
    );

    montar("/estado");

    const tarjetaKeycloak = (await screen.findByText("Keycloak", { selector: "span" })).closest("section");
    await waitFor(() => expect(within(tarjetaKeycloak as HTMLElement).getByText("Arriba")).toBeTruthy());
    const tarjetaFinanzas = screen.getByText("finanzas", { selector: "span" }).closest("section");
    expect(within(tarjetaFinanzas as HTMLElement).getByText("Sin respuesta")).toBeTruthy();
    expect(screen.queryByText("kc-front")).toBeNull();
    expect(screen.getAllByText("Aún no hay comprobación de salud para este servicio.")).toHaveLength(3);
  });

});

function prepararFetch(sesiones: unknown[] = [], opcionesMenu: MenuOpcion[] = []) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
    const url = String(input);
    if (url === "/api/menu") {
      return new Response(JSON.stringify(opcionesMenu), { status: 200 });
    }
    if (url.endsWith("/sessions")) {
      return new Response(JSON.stringify(sesiones), { status: 200 });
    }
    return new Response("[]", { status: 200 });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

describe("panel de chat", () => {
  const panel = () => screen.getByRole("region", { name: "Chat con Lara" });
  const ventana = () =>
    within(screen.getByRole("group", { name: "Ventana del chat" }))
      .getAllByRole("button")
      .map((boton) => boton.getAttribute("aria-label"));

  it("acompaña a las vistas con solo dos botones de ventana", async () => {
    prepararFetch();

    montar("/calendario");

    await screen.findByRole("heading", { name: "Calendario", level: 1 });
    expect(await within(panel()).findByRole("textbox", { name: "Mensaje para Lara" })).toBeTruthy();
    expect(ventana()).toEqual(["Pantalla completa", "Ocultar chat"]);
    expect(screen.queryByRole("button", { name: "Lara" })).toBeNull();
  });

  it("dentro de Finanzas es el asistente de finanzas y conserva la importación", async () => {
    prepararFetch();

    montar("/finanzas/resumen");

    expect(await screen.findByRole("heading", { name: "Asistente de finanzas", level: 2 })).toBeTruthy();
    expect(within(panel()).getByRole("button", { name: "Adjuntar archivo" })).toBeTruthy();
    expect(screen.queryByRole("textbox", { name: "Mensaje para Lara" })).toBeNull();
  });

  it("pantalla completa lleva a la ruta del chat y al salir vuelve a la vista", async () => {
    prepararFetch();

    montar("/calendario");
    fireEvent.click(await screen.findByRole("button", { name: "Pantalla completa" }));

    expect(await screen.findByRole("heading", { name: /Hola, ana\. ¿En qué te ayudo/ })).toBeTruthy();
    expect(screen.queryByRole("heading", { name: "Calendario" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Salir de pantalla completa" }));

    expect(await screen.findByRole("heading", { name: "Calendario", level: 1 })).toBeTruthy();
  });

  it("al ocultarlo queda el botón Lara con el foco, y lo vuelve a abrir", async () => {
    prepararFetch();

    montar("/calendario");
    fireEvent.click(await screen.findByRole("button", { name: "Ocultar chat" }));

    const lara = screen.getByRole("button", { name: "Lara" });
    expect(document.activeElement).toBe(lara);
    expect(screen.queryByRole("region", { name: "Chat con Lara" })).toBeNull();

    fireEvent.click(lara);

    expect(panel()).toBeTruthy();
  });

  it("conserva el borrador al cambiar de vista y al ocultarlo", async () => {
    prepararFetch();

    montar("/calendario");
    const campo = await screen.findByRole("textbox", { name: "Mensaje para Lara" });
    fireEvent.change(campo, { target: { value: "borrador de ejemplo" } });
    fireEvent.click(screen.getByRole("button", { name: "Ocultar chat" }));
    fireEvent.click(screen.getByRole("link", { name: "Documentos" }));
    fireEvent.click(screen.getByRole("button", { name: "Lara" }));

    expect(screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Mensaje para Lara" }).value).toBe(
      "borrador de ejemplo",
    );
  });

  it("el borde cambia el ancho con las flechas, dentro de sus límites", async () => {
    prepararFetch();

    montar("/calendario");
    const borde = await screen.findByRole("separator", { name: "Ajustar ancho del chat" });
    expect(borde.getAttribute("aria-valuenow")).toBe("360");

    fireEvent.keyDown(borde, { key: "ArrowLeft" });
    expect(borde.getAttribute("aria-valuenow")).toBe("390");

    for (let i = 0; i < 20; i += 1) {
      fireEvent.keyDown(borde, { key: "ArrowRight" });
    }
    expect(borde.getAttribute("aria-valuenow")).toBe("260");
  });

  it("el título lo mueve abajo y a la derecha con las flechas", async () => {
    prepararFetch();

    montar("/calendario");
    fireEvent.keyDown(await screen.findByRole("button", { name: /mover el chat/i }), { key: "ArrowDown" });
    expect(screen.getByRole("separator", { name: "Ajustar alto del chat" })).toBeTruthy();

    fireEvent.keyDown(screen.getByRole("button", { name: /mover el chat/i }), { key: "ArrowRight" });
    expect(screen.getByRole("separator", { name: "Ajustar ancho del chat" })).toBeTruthy();
  });

  it("un toque en el título abre el menú para moverlo, sin arrastrar", async () => {
    prepararFetch();

    montar("/calendario");
    const titulo = await screen.findByRole("button", { name: /mover el chat/i });
    expect(screen.queryByRole("button", { name: "Mover abajo" })).toBeNull();
    fireEvent.click(titulo);
    fireEvent.click(screen.getByRole("button", { name: "Mover abajo" }));

    expect(screen.getByRole("separator", { name: "Ajustar alto del chat" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Mover abajo" })).toBeNull();
  });

  it.each([
    ["(width < 62.5rem)", "abajo"],
    ["(width < 47.5rem)", "oculto"],
  ])("con %s queda %s", async (consultaActiva, estado) => {
    vi.stubGlobal(
      "matchMedia",
      vi.fn((consulta: string) => ({
        matches: consulta === consultaActiva,
        media: consulta,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    );
    prepararFetch();

    montar("/calendario");
    await screen.findByRole("heading", { name: "Calendario", level: 1 });

    if (estado === "abajo") {
      expect(await screen.findByRole("separator", { name: "Ajustar alto del chat" })).toBeTruthy();
      expect(screen.queryByRole("button", { name: /mover el chat/i })).toBeNull();
    } else {
      expect(screen.queryByRole("region", { name: "Chat con Lara" })).toBeNull();
      fireEvent.click(screen.getByRole("button", { name: "Lara" }));
      expect(await screen.findByRole("button", { name: "Salir de pantalla completa" })).toBeTruthy();
    }
  });
});

describe("widgets de Finanzas desde el chat", () => {
  async function pedir(texto: string) {
    const campo = await screen.findByRole<HTMLTextAreaElement>("textbox", {
      name: "Mensaje para el asistente de finanzas",
    });
    await waitFor(() => expect(campo.disabled).toBe(false));
    fireEvent.change(campo, { target: { value: texto } });
    fireEvent.submit(campo.closest("form") as HTMLFormElement);
  }

  const widgets = () =>
    within(screen.getByRole("list", { name: "Widgets de Finanzas" }))
      .getAllByRole("listitem")
      .map((item) => item.getAttribute("aria-label"));

  it("agrega varios en una frase, los ordena y los quita sin llamar al agente", async () => {
    const fetchMock = prepararFetch();

    montar("/finanzas/resumen");
    await screen.findByRole("list", { name: "Widgets de Finanzas" });
    expect(widgets()).not.toContain("Total");

    await pedir("ponme en Finanzas el widget de trading USA y MX y el total");
    expect(widgets().slice(-3)).toEqual(["Trading USA", "Trading MX", "Total"]);
    expect(screen.getByText("Hecho: puse Trading USA, Trading MX, Total en Finanzas.")).toBeTruthy();

    await pedir("pon trading MX arriba");
    expect(widgets()[0]).toBe("Trading MX");

    await pedir("quita el total");
    expect(widgets()).not.toContain("Total");
    expect(fetchMock.mock.calls.map(([url]) => String(url))).not.toContain("/adk/run_sse");
  });

  it("sin backend de inversiones los widgets dicen que no hay portafolio, sin cifras", async () => {
    prepararFetch();

    montar("/finanzas/resumen");
    fireEvent.click(await screen.findByRole("button", { name: "Agregar Total" }));

    const total = screen.getByRole("listitem", { name: "Total" });
    expect(await within(total).findByText("Aún no hay portafolio.")).toBeTruthy();
    expect(within(total).queryByText(/por dólar/)).toBeNull();
  });
});

describe("color y modo", () => {
  const raiz = document.documentElement;
  const variable = (nombre: string) => raiz.style.getPropertyValue(nombre);

  afterEach(() => {
    localStorage.clear();
    raiz.removeAttribute("style");
    delete raiz.dataset.color;
    delete raiz.dataset.tono;
    delete raiz.dataset.theme;
  });

  async function abrirSelector() {
    montar("/calendario");
    await screen.findByRole("button", { name: "Menú de ana" });
    abrirMenuUsuario();
    return screen.getByRole("radiogroup", { name: "Colores" });
  }

  it("ofrece 7 diseñados, 8 generados y el personalizado, con su contenido aplicado al elegir", async () => {
    prepararFetch();
    const fila = await abrirSelector();
    expect(within(fila).getAllByRole("radio")).toHaveLength(16);

    fireEvent.click(within(fila).getByRole("radio", { name: "Océano" }));
    expect(raiz.dataset.color).toBe("oceano");
    expect(variable("--color-acento-claro")).toBe("");

    fireEvent.click(within(fila).getByRole("radio", { name: "Magenta" }));
    expect(raiz.dataset.color).toBeUndefined();
    expect(variable("--color-acento-claro")).toMatch(/^#[0-9a-f]{6}$/);

    fireEvent.click(within(fila).getByRole("radio", { name: "Grafito" }));
    expect(variable("--color-acento-claro")).toBe("");
  });

  it("el deslizador y el tono pasan al color libre", async () => {
    prepararFetch();
    const fila = await abrirSelector();
    const matiz = screen.getByRole("slider", { name: "Tono del color" });

    fireEvent.keyDown(matiz, { key: "Home" });
    expect(matiz.getAttribute("aria-valuenow")).toBe("0");
    expect(within(fila).getByRole("radio", { name: "Personalizado" }).getAttribute("aria-checked")).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Pastel" }));
    expect(raiz.dataset.tono).toBe("pastel");
    expect(screen.getByText("Personalizado pastel")).toBeTruthy();
  });

  it("Lara cambia modo y color sin llamar al agente", async () => {
    const fetchMock = prepararFetch();
    montar("/calendario");
    const campo = await screen.findByRole<HTMLTextAreaElement>("textbox", { name: "Mensaje para Lara" });
    const pedir = async (texto: string) => {
      await waitFor(() => expect(campo.disabled).toBe(false));
      fireEvent.change(campo, { target: { value: texto } });
      fireEvent.submit(campo.closest("form") as HTMLFormElement);
    };

    await pedir("modo oscuro");
    expect(raiz.dataset.theme).toBe("oscuro");
    expect(localStorage.getItem("lara.tema")).toBe("oscuro");

    await pedir("azul pastel");
    expect(raiz.dataset.tono).toBe("pastel");
    expect(screen.getByText("Hecho: color Personalizado pastel.")).toBeTruthy();
    expect(Object.keys(localStorage)).toEqual(["lara.tema"]);
    expect(fetchMock.mock.calls.map(([url]) => String(url))).not.toContain("/adk/run_sse");
  });
});

describe("periodo de Finanzas", () => {
  it("cambia entre Mes, Año y Todo; las flechas siguen al alcance", async () => {
    prepararFetch();

    montar("/finanzas/resumen");
    const grupo = await screen.findByRole("group", { name: "Alcance" });
    expect(screen.getByRole("button", { name: "Mes anterior" })).toBeTruthy();

    fireEvent.click(within(grupo).getByRole("button", { name: "Año" }));
    expect(screen.getByRole("button", { name: "Año anterior" })).toBeTruthy();
    expect((await screen.findAllByText(/aún no está disponible/)).length).toBeGreaterThan(0);

    fireEvent.click(within(grupo).getByRole("button", { name: "Todo" }));
    expect(screen.queryByRole("group", { name: "Periodo" })).toBeNull();
    expect(within(grupo).getByRole("button", { name: "Todo" }).getAttribute("aria-pressed")).toBe("true");
  });
});

describe("documentos y chat", () => {
  it("sin servicio de documentos la pantalla lo dice y no llama al agente", async () => {
    const fetchMock = prepararFetch();

    montar("/documentos");
    expect(await screen.findByText("Los documentos aún no están disponibles.")).toBeTruthy();
    expect(fetchMock.mock.calls.map(([url]) => String(url))).not.toContain("/adk/run_sse");
  });
});

