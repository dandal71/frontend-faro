import type { SesionProductoFaro } from "@/features/auth/types";
import { apiGatewayPublic } from "./apiClient";

export type RespuestaIngresarFaro = Pick<
  SesionProductoFaro,
  "usuarioId" | "organizacionId" | "producto" | "valido"
>;

async function ingresarFaro(token: string): Promise<RespuestaIngresarFaro> {
  const body = await apiGatewayPublic<unknown>("/auth/ingresar-faro", {
    method: "POST",
    body: JSON.stringify({ token }),
  });

  const data = body as Record<string, unknown> | null;
  if (
    !data ||
    data.valido !== true ||
    typeof data.usuarioId !== "string" ||
    typeof data.organizacionId !== "string" ||
    typeof data.producto !== "string"
  ) {
    throw new Error("Respuesta del servidor incompleta");
  }

  return {
    usuarioId: data.usuarioId,
    organizacionId: data.organizacionId,
    producto: data.producto,
    valido: true as const,
  };
}

/** Autenticación del producto contra el gateway (sin otras rutas en el cliente). */
export const authApi = {
  ingresarFaro,
} as const;
