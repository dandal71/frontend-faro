/**
 * Evita redirecciones abiertas: solo rutas relativas internas.
 */
export function destinoSeguroTrasIngreso(raw: string | null, defecto: string): string {
  if (!raw?.trim()) return defecto;
  const t = raw.trim();
  if (t.includes("://") || t.startsWith("//")) return defecto;
  if (!t.startsWith("/")) return defecto;
  return t;
}
