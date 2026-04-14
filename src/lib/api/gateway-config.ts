/**
 * Base URL del único backend que conoce el frontend: el **gateway** FARO.
 *
 * @see `apiClient.ts` — construcción de URLs; no añadir aquí hosts de servicios internos.
 */
export function urlBaseGateway(): string {
  const g =
    process.env.NEXT_PUBLIC_FARO_GATEWAY_URL?.trim() ?? "http://localhost:3020";
  return g.replace(/\/$/, "");
}

/** Prefijo de API del producto expuesta por el gateway (`/faro/...`). */
export function urlPrefijoFaro(): string {
  return `${urlBaseGateway()}/faro`;
}
