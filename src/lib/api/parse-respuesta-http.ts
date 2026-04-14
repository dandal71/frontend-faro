/**
 * Usado solo desde el pipeline HTTP en `apiClient.ts`. No usar directamente en pantallas.
 *
 * Parsea JSON; si el cuerpo no es JSON válido, devuelve un mensaje acotado (evita HTML crudo en UI).
 */
export function parsearCuerpoRespuesta(text: string): unknown {
  const t = text.trim();
  if (!t) return null;
  try {
    return JSON.parse(t) as unknown;
  } catch {
    return { message: t.length > 300 ? `${t.slice(0, 300)}…` : t };
  }
}
