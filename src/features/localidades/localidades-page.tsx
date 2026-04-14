"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ColumnDef } from "@tanstack/react-table";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { DataTable } from "@/components/data-table/data-table";
import { EmptyState } from "@/components/layout/empty-state";
import { FilterBar } from "@/components/layout/filter-bar";
import { FormDrawer } from "@/components/layout/form-drawer";
import { PageHeader } from "@/components/layout/page-header";
import { StatusBadge } from "@/components/layout/status-badge";
import { useDebounce } from "@/hooks/use-debounce";
import { localidadesApi, mensajeErrorApi, provinciasApi } from "@/lib/api";
import { esquemaLocalidad } from "@/lib/validations/catalogo";
import type { Localidad, Provincia } from "@/types/catalogo";
import { z } from "zod";

type FormLocalidad = z.infer<typeof esquemaLocalidad>;
type EstadoFiltro = "TODOS" | "ACTIVOS" | "INACTIVOS";

export function LocalidadesPage() {
  const qc = useQueryClient();
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<EstadoFiltro>("TODOS");
  const [provinciaId, setProvinciaId] = useState("");
  const [pagina, setPagina] = useState(1);
  const [abierto, setAbierto] = useState(false);
  const [edicion, setEdicion] = useState<Localidad | null>(null);
  const busquedaDebounced = useDebounce(busqueda, 300);

  const { data: dataProvincias } = useQuery({
    queryKey: ["provincias-opciones"],
    queryFn: () => provinciasApi.listar({ limite: 300, pagina: 1, activo: true }),
  });
  const provincias = dataProvincias?.datos ?? [];
  const mapaProvincia = new Map(provincias.map((p) => [p.id, p.nombre]));

  const form = useForm<FormLocalidad>({
    resolver: zodResolver(esquemaLocalidad),
    defaultValues: { provinciaId: "", nombre: "", codigoPostal: "", activo: true },
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["localidades", busquedaDebounced, estado, provinciaId, pagina],
    queryFn: () =>
      localidadesApi.listar({
        busqueda: busquedaDebounced || undefined,
        provinciaId: provinciaId || undefined,
        activo: estado === "TODOS" ? undefined : estado === "ACTIVOS",
        pagina,
        limite: 10,
      }),
  });

  const crear = useMutation({
    mutationFn: localidadesApi.crear,
    onSuccess: () => { toast.success("Localidad creada"); qc.invalidateQueries({ queryKey: ["localidades"] }); cerrarDrawer(); },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });
  const actualizar = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<FormLocalidad> }) =>
      localidadesApi.actualizar(id, payload),
    onSuccess: () => { toast.success("Localidad actualizada"); qc.invalidateQueries({ queryKey: ["localidades"] }); cerrarDrawer(); },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });
  const desactivar = useMutation({
    mutationFn: localidadesApi.desactivar,
    onSuccess: () => { toast.success("Localidad desactivada"); qc.invalidateQueries({ queryKey: ["localidades"] }); },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });

  const columnas: ColumnDef<Localidad>[] = [
      { id: "provincia", header: "Provincia", meta: { alineacion: "izquierda" }, cell: ({ row }) => mapaProvincia.get(row.original.provinciaId) ?? row.original.provinciaId },
      { accessorKey: "nombre", header: "Nombre", meta: { alineacion: "izquierda" } },
      { accessorKey: "codigoPostal", header: "Codigo postal", meta: { alineacion: "centro" } },
      { accessorKey: "activo", header: "Estado", meta: { alineacion: "centro" }, cell: ({ row }) => <StatusBadge activo={row.original.activo} /> },
      {
        id: "acciones",
        header: "Acciones",
        meta: { alineacion: "centro" },
        cell: ({ row }) => (
          <div className="inline-flex items-center gap-1">
            <button className="rounded p-1 hover:bg-slate-100" onClick={() => abrirEdicion(row.original)}><Pencil className="h-4 w-4" /></button>
            {row.original.activo ? <button className="rounded p-1 text-rose-600 hover:bg-rose-50" onClick={() => confirmarDesactivar(row.original)}><Trash2 className="h-4 w-4" /></button> : null}
          </div>
        ),
      },
    ];

  const abrirCreacion = () => {
    setEdicion(null);
    form.reset({ provinciaId: "", nombre: "", codigoPostal: "", activo: true });
    setAbierto(true);
  };
  const abrirEdicion = (localidad: Localidad) => {
    setEdicion(localidad);
    form.reset({ provinciaId: localidad.provinciaId, nombre: localidad.nombre, codigoPostal: localidad.codigoPostal ?? "", activo: localidad.activo });
    setAbierto(true);
  };
  const cerrarDrawer = () => { setAbierto(false); setEdicion(null); };
  const confirmarDesactivar = (localidad: Localidad) => {
    if (!window.confirm(`Se desactivara ${localidad.nombre}. Continuar?`)) return;
    desactivar.mutate(localidad.id);
  };

  const onSubmit = form.handleSubmit((values) => {
    const payload = { ...values, codigoPostal: values.codigoPostal || undefined };
    if (edicion) { actualizar.mutate({ id: edicion.id, payload }); return; }
    crear.mutate(payload);
  });

  return (
    <section>
      <PageHeader contexto="FARO / Catalogos" titulo="Localidades" descripcion="Administra las localidades del sistema" accion={<button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white" onClick={abrirCreacion}><Plus className="h-4 w-4" /> Nueva localidad</button>} />

      <FilterBar>
        <div className="md:col-span-5"><input className="w-full rounded-lg border px-3 py-2 text-sm" placeholder="Buscar por nombre" value={busqueda} onChange={(e)=>{setPagina(1);setBusqueda(e.target.value);}} /></div>
        <div className="md:col-span-3"><select className="w-full rounded-lg border px-3 py-2 text-sm" value={provinciaId} onChange={(e)=>{setPagina(1);setProvinciaId(e.target.value);}}><option value="">Todas las provincias</option>{provincias.map((p: Provincia)=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select></div>
        <div className="md:col-span-2"><select className="w-full rounded-lg border px-3 py-2 text-sm" value={estado} onChange={(e)=>{setPagina(1);setEstado(e.target.value as EstadoFiltro);}}><option value="TODOS">Todos</option><option value="ACTIVOS">Activos</option><option value="INACTIVOS">Inactivos</option></select></div>
        <div className="md:col-span-2 md:text-right"><button className="rounded-lg border px-3 py-2 text-sm" onClick={()=>{setBusqueda("");setProvinciaId("");setEstado("TODOS");setPagina(1);}}>Limpiar</button></div>
      </FilterBar>

      {isLoading ? <p className="text-sm text-slate-500">Cargando...</p> : null}
      {isError ? (
        <p className="text-sm text-rose-600">{mensajeErrorApi(error)}</p>
      ) : null}
      {!isLoading && !isError && (data?.datos.length ?? 0) === 0 ? <EmptyState mensaje="No hay localidades cargadas." /> : null}
      {data && data.datos.length > 0 ? <DataTable columnas={columnas} datos={data.datos} /> : null}

      <FormDrawer abierto={abierto} titulo={edicion ? "Editar localidad" : "Nueva localidad"} descripcion="Completa los datos y guarda cambios." onCerrar={cerrarDrawer}>
        <form className="space-y-3" onSubmit={onSubmit}>
          <div><label className="mb-1 block text-sm font-medium">Provincia</label><select className="w-full rounded-lg border px-3 py-2 text-sm" {...form.register("provinciaId")}><option value="">Selecciona una provincia</option>{provincias.map((p)=><option key={p.id} value={p.id}>{p.nombre}</option>)}</select></div>
          <div><label className="mb-1 block text-sm font-medium">Nombre</label><input className="w-full rounded-lg border px-3 py-2 text-sm" {...form.register("nombre")} /></div>
          <div><label className="mb-1 block text-sm font-medium">Codigo postal</label><input className="w-full rounded-lg border px-3 py-2 text-sm" {...form.register("codigoPostal")} /></div>
          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" {...form.register("activo")} /> Activo</label>
          <div className="flex justify-end gap-2"><button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={cerrarDrawer}>Cancelar</button><button type="submit" className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white">Guardar</button></div>
        </form>
      </FormDrawer>
    </section>
  );
}
