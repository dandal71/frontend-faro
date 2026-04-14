"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import type { SesionProductoFaro } from "./types";
import {
  EVENTO_SESION_INVALIDA,
  guardarSesion,
  leerSesion,
  limpiarSesion,
} from "./session-store";

type ValorContexto = {
  sesion: SesionProductoFaro | null;
  establecerSesion: (datos: Omit<SesionProductoFaro, "establecidaEn">) => void;
  cerrarSesion: () => void;
  hidratado: boolean;
};

const Ctx = createContext<ValorContexto | null>(null);

export function SesionFaroProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [sesion, setSesion] = useState<SesionProductoFaro | null>(null);
  const [hidratado, setHidratado] = useState(false);

  const cerrarSesion = useCallback(() => {
    limpiarSesion();
    setSesion(null);
  }, []);

  const establecerSesion = useCallback(
    (datos: Omit<SesionProductoFaro, "establecidaEn">) => {
      guardarSesion(datos);
      // Misma forma que valida `apiGatewayProducto` vía `leerSesion()`.
      setSesion(leerSesion());
    },
    [],
  );

  useEffect(() => {
    setSesion(leerSesion());
    setHidratado(true);
  }, []);

  useEffect(() => {
    const onInvalida = () => {
      setSesion(null);
      router.replace("/ingresar");
    };
    window.addEventListener(EVENTO_SESION_INVALIDA, onInvalida);
    return () => window.removeEventListener(EVENTO_SESION_INVALIDA, onInvalida);
  }, [router]);

  const value = useMemo(
    () => ({
      sesion,
      establecerSesion,
      cerrarSesion,
      hidratado,
    }),
    [sesion, establecerSesion, cerrarSesion, hidratado],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSesionFaro(): ValorContexto {
  const v = useContext(Ctx);
  if (!v) {
    throw new Error("useSesionFaro debe usarse dentro de SesionFaroProvider");
  }
  return v;
}
