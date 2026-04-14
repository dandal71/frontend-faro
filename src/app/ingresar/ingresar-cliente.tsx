"use client";

import { useSesionFaro } from "@/features/auth/sesion-faro-provider";
import { authApi } from "@/lib/api";
import { destinoSeguroTrasIngreso } from "@/lib/navegacion/destino-seguro";
import { Loader2 } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

type Estado = "cargando" | "validando" | "error";

export function IngresarCliente() {
  const router = useRouter();
  const params = useSearchParams();
  const { establecerSesion, sesion, hidratado } = useSesionFaro();

  const [estado, setEstado] = useState<Estado>("cargando");
  const [mensajeError, setMensajeError] = useState<string | null>(null);

  const tokenParam = params.get("token")?.trim() ?? "";
  const destinoParam = params.get("destino");

  useEffect(() => {
    if (hidratado && sesion && !tokenParam) {
      router.replace(destinoSeguroTrasIngreso(destinoParam, "/dashboard"));
    }
  }, [hidratado, sesion, tokenParam, destinoParam, router]);

  useEffect(() => {
    if (tokenParam) return;
    if (!hidratado) return;
    if (sesion) return;
    setEstado("error");
    setMensajeError("Enlace invalido: falta el token de acceso.");
  }, [tokenParam, hidratado, sesion]);

  useEffect(() => {
    if (!tokenParam) return;

    const destino = destinoSeguroTrasIngreso(destinoParam, "/dashboard");
    let cancelado = false;

    async function ejecutar() {
      setEstado("validando");
      setMensajeError(null);
      try {
        const respuesta = await authApi.ingresarFaro(tokenParam);
        if (cancelado) return;

        establecerSesion({
          token: tokenParam,
          usuarioId: respuesta.usuarioId,
          organizacionId: respuesta.organizacionId,
          producto: respuesta.producto,
          valido: true,
        });

        router.replace(destino);
      } catch (e) {
        if (cancelado) return;
        setEstado("error");
        const msg =
          e instanceof Error ? e.message : "No se pudo validar el acceso.";
        setMensajeError(
          msg.includes("401") || /inv[aá]lido|expirado/i.test(msg)
            ? "El enlace de acceso no es valido o ha expirado. Solicita un nuevo acceso desde la plataforma."
            : "Error al ingresar al sistema. Intenta de nuevo mas tarde.",
        );
      }
    }

    void ejecutar();
    return () => {
      cancelado = true;
    };
  }, [tokenParam, destinoParam, establecerSesion, router]);

  if (estado === "error" && mensajeError) {
    return (
      <div className="mx-auto flex min-h-[50vh] max-w-md flex-col justify-center px-4">
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-6 text-center shadow-sm">
          <h1 className="text-lg font-semibold text-rose-900">
            No se pudo acceder a FARO
          </h1>
          <p className="mt-3 text-sm text-rose-800">{mensajeError}</p>
          <button
            type="button"
            className="mt-6 rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800"
            onClick={() => router.push("/")}
          >
            Volver al inicio
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[50vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <Loader2 className="h-10 w-10 animate-spin text-indigo-600" aria-hidden />
      <p className="mt-6 text-base font-medium text-slate-800">
        {estado === "cargando" ? "Cargando FARO..." : "Validando acceso..."}
      </p>
      <p className="mt-2 text-sm text-slate-600">
        Un momento mientras verificamos tu enlace.
      </p>
    </div>
  );
}
