import { leerSesion, notificarSesionInvalida } from "@/features/auth/session-store";
import { urlBaseGateway, urlPrefijoFaro } from "./gateway-config";
import { parsearCuerpoRespuesta } from "./parse-respuesta-http";

export class ErrorApiFaro extends Error {
  constructor(
    message: string,
    public readonly status: number,
    public readonly body: unknown,
    public readonly codigo?: "SESION_REQUERIDA" | "NO_AUTORIZADO" | "PROHIBIDO" | "OTRO",
  ) {
    super(message);
    this.name = "ErrorApiFaro";
  }
}

function mensajeDesdeCuerpo(body: unknown, status: number): string {
  if (body && typeof body === "object" && body !== null && "message" in body) {
    const m = (body as { message?: unknown }).message;
    if (typeof m === "string" && m.trim()) return m;
  }
  if (status === 401) return "No autorizado";
  if (status === 403) return "Acceso denegado";
  return `Error ${status}`;
}

function armarUrl(base: string, path: string): string {
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

type OpcionesRequest = { conSesionProducto: false } | { conSesionProducto: true };

/**
 * Único pipeline HTTP JSON hacia el gateway. Módulos nuevos deben usar
 * `apiGatewayPublic` o `apiGatewayProducto`, no `fetch` suelto.
 */
async function requestGatewayJson<T>(
  url: string,
  init: RequestInit | undefined,
  opciones: OpcionesRequest,
): Promise<T> {
  const headers = new Headers(init?.headers);
  if (!headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  if (opciones.conSesionProducto) {
    const sesion = leerSesion();
    if (!sesion) {
      notificarSesionInvalida();
      throw new ErrorApiFaro(
        "Sesion requerida",
        401,
        null,
        "SESION_REQUERIDA",
      );
    }
    headers.set("Authorization", `Bearer ${sesion.token}`);
    headers.set("x-organizacion-id", sesion.organizacionId);
  }

  const res = await fetch(url, { ...init, headers });
  const text = await res.text();
  const body = parsearCuerpoRespuesta(text);

  if (!res.ok) {
    if (opciones.conSesionProducto && res.status === 401) {
      notificarSesionInvalida();
      throw new ErrorApiFaro(
        mensajeDesdeCuerpo(body, res.status),
        res.status,
        body,
        "NO_AUTORIZADO",
      );
    }
    if (opciones.conSesionProducto && res.status === 403) {
      throw new ErrorApiFaro(
        mensajeDesdeCuerpo(body, res.status),
        res.status,
        body,
        "PROHIBIDO",
      );
    }
    throw new ErrorApiFaro(
      mensajeDesdeCuerpo(body, res.status),
      res.status,
      body,
      "OTRO",
    );
  }

  return body as T;
}

/**
 * Rutas públicas del gateway (sin JWT FARO), p. ej. `POST /auth/ingresar-faro`.
 * No invalida la sesión local ante errores HTTP.
 */
export async function apiGatewayPublic<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = armarUrl(urlBaseGateway(), path);
  return requestGatewayJson<T>(url, init, { conSesionProducto: false });
}

/**
 * Rutas del producto: `{gateway}/faro/...` con JWT y organización.
 * Nuevos módulos de dominio (CRUD, reportes, etc.) deben construir paths aquí.
 */
export async function apiGatewayProducto<T>(
  path: string,
  init?: RequestInit,
): Promise<T> {
  const url = armarUrl(urlPrefijoFaro(), path);
  return requestGatewayJson<T>(url, init, { conSesionProducto: true });
}

export function esErrorApiFaro(err: unknown): err is ErrorApiFaro {
  return err instanceof ErrorApiFaro;
}
