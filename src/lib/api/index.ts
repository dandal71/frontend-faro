/**
 * Capa HTTP de FARO: **solo** el gateway (`NEXT_PUBLIC_FARO_GATEWAY_URL`).
 *
 * - `apiGatewayPublic` / `apiGatewayProducto`: únicos `fetch` al backend (ver `apiClient.ts`).
 * - `authApi` + `*Api` de dominio: agrupan endpoints; los módulos nuevos siguen el mismo patrón
 *   (un archivo `miModuloApi.ts` que solo llama a `apiGatewayProducto`).
 * - `mensajeErrorApi`: textos seguros para UI ante `ErrorApiFaro` u otros errores.
 */

export {
  apiGatewayProducto,
  apiGatewayPublic,
  ErrorApiFaro,
  esErrorApiFaro,
} from "./apiClient";
export { authApi, type RespuestaIngresarFaro } from "./authApi";
export { localidadesApi, type FiltroLocalidad } from "./localidadesApi";
export { mensajeErrorApi } from "./error-amigable";
export { paisesApi, type FiltroPais } from "./paisesApi";
export { provinciasApi, type FiltroProvincia } from "./provinciasApi";
export { parsearCuerpoRespuesta } from "./parse-respuesta-http";
export { urlBaseGateway, urlPrefijoFaro } from "./gateway-config";
