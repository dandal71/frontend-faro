"use client";

import { Loader2 } from "lucide-react";
import { type ReactNode } from "react";
import { useRedirigirSiSinSesion } from "./use-requerir-sesion";

/**
 * Envuelve rutas privadas: exige sesión FARO hidratada y válida.
 * La redirección a /ingresar si no hay sesión está centralizada en useRedirigirSiSinSesion.
 */
export function ProtectedLayout({ children }: { children: ReactNode }) {
  const { sesionLista, hidratado } = useRedirigirSiSinSesion();

  if (!hidratado) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-700">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" aria-hidden />
        <p className="text-sm font-medium">Iniciando sesion...</p>
      </div>
    );
  }

  if (!sesionLista) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-50 text-slate-700">
        <Loader2 className="h-10 w-10 animate-spin text-indigo-600" aria-hidden />
        <p className="text-sm font-medium">Redirigiendo al acceso...</p>
      </div>
    );
  }

  return <>{children}</>;
}
