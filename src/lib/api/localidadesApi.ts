import type { Localidad, RespuestaPaginada } from "@/types/catalogo";
import { apiGatewayProducto } from "./apiClient";

export type FiltroLocalidad = {
  busqueda?: string;
  provinciaId?: string;
  activo?: boolean;
  pagina?: number;
  limite?: number;
};

function qs(filtro: FiltroLocalidad) {
  const p = new URLSearchParams();
  if (filtro.busqueda) p.set("busqueda", filtro.busqueda);
  if (filtro.provinciaId) p.set("provinciaId", filtro.provinciaId);
  if (filtro.activo !== undefined) p.set("activo", String(filtro.activo));
  if (filtro.pagina) p.set("pagina", String(filtro.pagina));
  if (filtro.limite) p.set("limite", String(filtro.limite));
  return p.toString();
}

export const localidadesApi = {
  listar: (filtro: FiltroLocalidad) =>
    apiGatewayProducto<RespuestaPaginada<Localidad>>(
      `/localidades${qs(filtro) ? `?${qs(filtro)}` : ""}`,
    ),
  crear: (payload: {
    provinciaId: string;
    nombre: string;
    codigoPostal?: string;
  }) =>
    apiGatewayProducto<Localidad>("/localidades", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  actualizar: (
    id: string,
    payload: {
      provinciaId?: string;
      nombre?: string;
      codigoPostal?: string;
      activo?: boolean;
    },
  ) =>
    apiGatewayProducto<Localidad>(`/localidades/${id}`, {
      method: "PATCH",
      body: JSON.stringify(payload),
    }),
  desactivar: (id: string) =>
    apiGatewayProducto<Localidad>(`/localidades/${id}`, { method: "DELETE" }),
};
