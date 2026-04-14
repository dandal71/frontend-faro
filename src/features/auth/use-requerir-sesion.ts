"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSesionFaro } from "./sesion-faro-provider";

const RUTA_INGRESAR = "/ingresar";

/**
 * Único lugar que redirige a /ingresar cuando la hidratación terminó y no hay sesión válida.
 * Las rutas privadas deben usar esto (p. ej. vía ProtectedLayout) en lugar de duplicar el efecto.
 */
export function useRedirigirSiSinSesion(): {
  sesionLista: boolean;
  hidratado: boolean;
} {
  const { sesion, hidratado } = useSesionFaro();
  const router = useRouter();

  useEffect(() => {
    if (hidratado && !sesion) {
      router.replace(RUTA_INGRESAR);
    }
  }, [hidratado, sesion, router]);

  return { sesionLista: hidratado && sesion !== null, hidratado };
}
