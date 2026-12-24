import type { AgentePort } from "../application/ports/AgentePort";
import type { AuthPort } from "../application/ports/AuthPort";
import type { DocumentosPort } from "../application/ports/DocumentosPort";
import type { EstadoLabPort } from "../application/ports/EstadoLabPort";
import type { FinanzasPort } from "../application/ports/FinanzasPort";
import type { IndicadoresPort } from "../application/ports/IndicadoresPort";
import type { InterpreteComandosPort } from "../application/ports/InterpreteComandosPort";
import type { InversionesPort } from "../application/ports/InversionesPort";
import type { MenuPort } from "../application/ports/MenuPort";
import type { ModeloPort } from "../application/ports/ModeloPort";
import type { PagosAMesesPort } from "../application/ports/PagosAMesesPort";
import type { PreferenciasUiPort } from "../application/ports/PreferenciasUiPort";
import { AdkAgenteAdapter } from "./adapters/AdkAgenteAdapter";
import { ApiHttpClient } from "./adapters/ApiHttpClient";
import { HttpEstadoLabAdapter } from "./adapters/HttpEstadoLabAdapter";
import { HttpFinanzasAdapter } from "./adapters/HttpFinanzasAdapter";
import { HttpMenuAdapter } from "./adapters/HttpMenuAdapter";
import { HttpModeloAdapter } from "./adapters/HttpModeloAdapter";
import { keycloakAuthAdapter } from "./adapters/KeycloakAuthAdapter";
import { SinDocumentosAdapter } from "./adapters/SinDocumentosAdapter";
import { SinIndicadoresAdapter } from "./adapters/SinIndicadoresAdapter";
import { SinInversionesAdapter } from "./adapters/SinInversionesAdapter";
import { SinPagosAMesesAdapter } from "./adapters/SinPagosAMesesAdapter";
import { MockAgenteAdapter } from "./mocks/MockAgenteAdapter";
import { MockAuthAdapter } from "./mocks/MockAuthAdapter";
import { MockDocumentosAdapter } from "./mocks/MockDocumentosAdapter";
import { MockEstadoLabAdapter } from "./mocks/MockEstadoLabAdapter";
import { MockFinanzasAdapter } from "./mocks/MockFinanzasAdapter";
import { MockIndicadoresAdapter } from "./mocks/MockIndicadoresAdapter";
import { MockInterpreteComandosAdapter } from "./mocks/MockInterpreteComandosAdapter";
import { MockInversionesAdapter } from "./mocks/MockInversionesAdapter";
import { MockMenuAdapter } from "./mocks/MockMenuAdapter";
import { MockModeloAdapter } from "./mocks/MockModeloAdapter";
import { MockPagosAMesesAdapter } from "./mocks/MockPagosAMesesAdapter";
import { MockPreferenciasUiAdapter } from "./mocks/MockPreferenciasUiAdapter";

/**
 * Adaptadores que usa la UI, uno por puerto.
 * Un adaptador por puerto: reales con Keycloak y backends, o mocks con VITE_USE_MOCKS=true.
 */
export interface Adaptadores {
  auth: AuthPort;
  agente: AgentePort;
  modelo: ModeloPort;
  estadoLab: EstadoLabPort;
  menu: MenuPort;
  finanzas: FinanzasPort;
  preferenciasUi: PreferenciasUiPort;
  inversiones: InversionesPort;
  interprete: InterpreteComandosPort;
  pagosAMeses: PagosAMesesPort;
  documentos: DocumentosPort;
  indicadores: IndicadoresPort;
}

/** Con VITE_USE_MOCKS=true la UI usa datos ficticios sin Keycloak ni backend (ver .env.example). */
export const usarMocks = import.meta.env.VITE_USE_MOCKS === "true";

function crearReales(): Adaptadores {
  const http = new ApiHttpClient(keycloakAuthAdapter);
  return {
    auth: keycloakAuthAdapter,
    agente: new AdkAgenteAdapter(keycloakAuthAdapter),
    modelo: new HttpModeloAdapter(http),
    estadoLab: new HttpEstadoLabAdapter(),
    menu: new HttpMenuAdapter(http),
    finanzas: new HttpFinanzasAdapter(http),
    // MOCK: /preferencias aún no existe en el backend.
    preferenciasUi: new MockPreferenciasUiAdapter(),
    inversiones: new SinInversionesAdapter(),
    // MOCK: el agente aún no tiene herramientas para cambiar la pantalla.
    interprete: new MockInterpreteComandosAdapter(),
    pagosAMeses: new SinPagosAMesesAdapter(),
    documentos: new SinDocumentosAdapter(),
    indicadores: new SinIndicadoresAdapter(),
  };
}

// MOCK: adaptadores ficticios que cumplen los mismos puertos que los reales.
function crearMocks(): Adaptadores {
  return {
    auth: new MockAuthAdapter(),
    agente: new MockAgenteAdapter(),
    modelo: new MockModeloAdapter(),
    estadoLab: new MockEstadoLabAdapter(),
    menu: new MockMenuAdapter(),
    finanzas: new MockFinanzasAdapter(),
    preferenciasUi: new MockPreferenciasUiAdapter(),
    inversiones: new MockInversionesAdapter(),
    interprete: new MockInterpreteComandosAdapter(),
    pagosAMeses: new MockPagosAMesesAdapter(),
    documentos: new MockDocumentosAdapter(),
    indicadores: new MockIndicadoresAdapter(),
  };
}

/**
 * Único lugar que decide qué adaptadores usa Lara: los reales o los mock, según VITE_USE_MOCKS.
 * @author Daniel Tovar
 * @since 2026-10-10
 */
export const adaptadores: Adaptadores = usarMocks ? crearMocks() : crearReales();
