import { IngresarCliente } from "./ingresar-cliente";
import { Suspense } from "react";

export default function IngresarPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[50vh] flex-col items-center justify-center px-4">
          <p className="text-sm text-slate-600">Cargando...</p>
        </div>
      }
    >
      <IngresarCliente />
    </Suspense>
  );
}
