import type { SesionProductoFaro } from "./types";

const CLAVE = "faro_sesion_producto";

export const EVENTO_SESION_INVALIDA = "faro-sesion-invalida";

/** Única validación de forma para la sesión persistida (fuente de verdad en storage). */
export function normalizarSesionGuardada(
  data: unknown,
): SesionProductoFaro | null {
  if (!data || typeof data !== "object") return null;
  const d = data as Record<string, unknown>;
  if (
    typeof d.token === "string" &&
    d.token.length > 0 &&
    typeof d.usuarioId === "string" &&
    typeof d.organizacionId === "string" &&
    typeof d.producto === "string" &&
    d.valido === true &&
    typeof d.establecidaEn === "string"
  ) {
    return d as SesionProductoFaro;
  }
  return null;
}

export function guardarSesion(sesion: Omit<SesionProductoFaro, "establecidaEn">): void {
  if (typeof window === "undefined") return;
  const completa: SesionProductoFaro = {
    ...sesion,
    establecidaEn: new Date().toISOString(),
  };
  try {
    sessionStorage.setItem(CLAVE, JSON.stringify(completa));
  } catch {
    /* ignore */
  }
}

export function leerSesion(): SesionProductoFaro | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(CLAVE);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    return normalizarSesionGuardada(parsed);
  } catch {
    return null;
  }
}

export function limpiarSesion(): void {
  if (typeof window === "undefined") return;
  try {
    sessionStorage.removeItem(CLAVE);
  } catch {
    /* ignore */
  }
}

let invalidacionPendiente = false;

/** Limpia almacenamiento y notifica para que la UI redirija (401/403 o token inválido). */
export function notificarSesionInvalida(): void {
  limpiarSesion();
  if (typeof window === "undefined") return;
  if (invalidacionPendiente) return;
  invalidacionPendiente = true;
  window.dispatchEvent(new CustomEvent(EVENTO_SESION_INVALIDA));
  queueMicrotask(() => {
    invalidacionPendiente = false;
  });
}
