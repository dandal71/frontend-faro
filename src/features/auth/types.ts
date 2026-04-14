/**
 * Sesión del producto FARO tras validar el token de acceso en el gateway.
 * El `token` es el JWT de acceso al producto enviado al gateway en `Authorization` para `/faro/*`.
 *
 * No se persiste `tenant`/schema: la resolución multi-tenant la hace el gateway con el token y cabeceras.
 */
export type SesionProductoFaro = {
  /** JWT de acceso FARO emitido por el gateway. */
  token: string;
  usuarioId: string;
  /** Contexto funcional de organización; el gateway deriva el resto. */
  organizacionId: string;
  producto: string;
  valido: true;
  establecidaEn: string;
};
