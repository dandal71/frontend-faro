import { ErrorApiFaro, esErrorApiFaro } from "./apiClient";

/** Mapea `ErrorApiFaro` (y fallos de red genéricos) a texto para el usuario. */
export function mensajeErrorApi(err: unknown): string {
  if (esErrorApiFaro(err)) {
    if (err.codigo === "SESION_REQUERIDA") {
      return "Tu sesion no esta disponible. Te redirigimos a ingresar.";
    }
    if (err.codigo === "NO_AUTORIZADO" || err.status === 401) {
      return "Tu sesion expiro o el acceso ya no es valido. Te redirigimos a ingresar.";
    }
    if (err.codigo === "PROHIBIDO" || err.status === 403) {
      return "No tenes permiso para esta accion. Si el problema continua, volve a ingresar desde la plataforma.";
    }
    if (err.status >= 500) {
      return "El servicio no esta disponible en este momento. Intenta de nuevo mas tarde.";
    }
    return "No se pudo completar la operacion. Intenta de nuevo.";
  }
  if (err instanceof TypeError && /fetch|network|failed/i.test(String(err.message))) {
    return "No hay conexion con el servidor. Revisa tu red e intenta de nuevo.";
  }
  if (err instanceof Error) {
    return "Ocurrio un error inesperado. Intenta de nuevo.";
  }
  return "Ocurrio un error inesperado.";
}
