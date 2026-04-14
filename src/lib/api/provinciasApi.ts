import type { Provincia, RespuestaPaginada } from "@/types/catalogo";
import { apiGatewayProducto } from "./apiClient";

export type FiltroProvincia = {
  busqueda?: string;
  paisId?: string;
  activo?: boolean;
  pagina?: number;
  limite?: number;
};

function qs(filtro: FiltroProvincia) {
  const p = new URLSearchParams();
  if (filtro.busqueda) p.set("busqueda", filtro.busqueda);
  if (filtro.paisId) p.set("paisId", filtro.paisId);
  if (filtro.activo !== undefined) p.set("activo", String(filtro.activo));
  if (filtro.pagina) p.set("pagina", String(filtro.pagina));
  if (filtro.limite) p.set("limite", String(filtro.limite));
  return p.toString();
}

export const provinciasApi = {
  listar: (filtro: FiltroProvincia) =>
    apiGatewayProducto<RespuestaPaginada<Provincia>>(
      `/provincias${qs(filtro) ? `?${qs(filtro)}` : ""}`,
    ),
  crear: (payload: { paisId: string; codigo?: string; nombre: string }) =>
    apiGatewayProducto<Provincia>("/provincias", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  actualizar: (
    id: string,
    payload: {
      paisId?: string;
      codigo?: string;
      nombre?: string;
      activo?: boolean;
    },
  ) =>
    apiGatewayProducto<Provincia>(`/provincias/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  desactivar: (id: string) =>
    apiGatewayProducto<Provincia>(`/provincias/${id}`, { method: "DELETE" }),
};
