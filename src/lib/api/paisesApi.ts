import type { Pais, RespuestaPaginada } from "@/types/catalogo";
import { apiGatewayProducto } from "./apiClient";

export type FiltroPais = {
  busqueda?: string;
  activo?: boolean;
  pagina?: number;
  limite?: number;
};

function qs(filtro: FiltroPais) {
  const p = new URLSearchParams();
  if (filtro.busqueda) p.set("busqueda", filtro.busqueda);
  if (filtro.activo !== undefined) p.set("activo", String(filtro.activo));
  if (filtro.pagina) p.set("pagina", String(filtro.pagina));
  if (filtro.limite) p.set("limite", String(filtro.limite));
  return p.toString();
}

export const paisesApi = {
  listar: (filtro: FiltroPais) =>
    apiGatewayProducto<RespuestaPaginada<Pais>>(
      `/paises${qs(filtro) ? `?${qs(filtro)}` : ""}`,
    ),
  crear: (payload: { codigo: string; nombre: string; activo?: boolean }) =>
    apiGatewayProducto<Pais>("/paises", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  actualizar: (
    id: string,
    payload: { codigo?: string; nombre?: string; activo?: boolean },
  ) =>
    apiGatewayProducto<Pais>(`/paises/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  desactivar: (id: string) =>
    apiGatewayProducto<Pais>(`/paises/${id}`, { method: "DELETE" }),
};
