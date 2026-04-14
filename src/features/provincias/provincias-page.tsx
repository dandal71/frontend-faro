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
import { mensajeErrorApi, paisesApi, provinciasApi } from "@/lib/api";
import { esquemaProvincia } from "@/lib/validations/catalogo";
import type { Pais, Provincia } from "@/types/catalogo";
import { z } from "zod";

type FormProvincia = z.infer<typeof esquemaProvincia>;
type EstadoFiltro = "TODOS" | "ACTIVOS" | "INACTIVOS";

export function ProvinciasPage() {
  const qc = useQueryClient();
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<EstadoFiltro>("TODOS");
  const [paisId, setPaisId] = useState("");
  const [pagina, setPagina] = useState(1);
  const [abierto, setAbierto] = useState(false);
  const [edicion, setEdicion] = useState<Provincia | null>(null);
  const busquedaDebounced = useDebounce(busqueda, 300);

  const { data: dataPaises } = useQuery({
    queryKey: ["paises-opciones"],
    queryFn: () => paisesApi.listar({ limite: 200, pagina: 1, activo: true }),
  });
  const paises = dataPaises?.datos ?? [];
  const mapaPais = new Map(paises.map((p) => [p.id, p.nombre]));

  const form = useForm<FormProvincia>({
    resolver: zodResolver(esquemaProvincia),
    defaultValues: { paisId: "", codigo: "", nombre: "", activo: true },
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["provincias", busquedaDebounced, estado, paisId, pagina],
    queryFn: () =>
      provinciasApi.listar({
        busqueda: busquedaDebounced || undefined,
        paisId: paisId || undefined,
        activo: estado === "TODOS" ? undefined : estado === "ACTIVOS",
        pagina,
        limite: 10,
      }),
  });

  const crear = useMutation({
    mutationFn: provinciasApi.crear,
    onSuccess: () => {
      toast.success("Provincia creada");
      qc.invalidateQueries({ queryKey: ["provincias"] });
      cerrarDrawer();
    },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });
  const actualizar = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<FormProvincia> }) =>
      provinciasApi.actualizar(id, payload),
    onSuccess: () => {
      toast.success("Provincia actualizada");
      qc.invalidateQueries({ queryKey: ["provincias"] });
      cerrarDrawer();
    },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });
  const desactivar = useMutation({
    mutationFn: provinciasApi.desactivar,
    onSuccess: () => {
      toast.success("Provincia desactivada");
      qc.invalidateQueries({ queryKey: ["provincias"] });
    },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });

  const columnas: ColumnDef<Provincia>[] = [
      {
        id: "pais",
        header: "Pais",
        meta: { alineacion: "izquierda" },
        cell: ({ row }) => mapaPais.get(row.original.paisId) ?? row.original.paisId,
      },
      { accessorKey: "codigo", header: "Codigo", meta: { alineacion: "centro" } },
      { accessorKey: "nombre", header: "Nombre", meta: { alineacion: "izquierda" } },
      {
        accessorKey: "activo",
        header: "Estado",
        meta: { alineacion: "centro" },
        cell: ({ row }) => <StatusBadge activo={row.original.activo} />,
      },
      {
        id: "acciones",
        header: "Acciones",
        meta: { alineacion: "centro" },
        cell: ({ row }) => (
          <div className="inline-flex items-center gap-1">
            <button className="rounded p-1 hover:bg-slate-100" onClick={() => abrirEdicion(row.original)}>
              <Pencil className="h-4 w-4" />
            </button>
            {row.original.activo ? (
              <button className="rounded p-1 text-rose-600 hover:bg-rose-50" onClick={() => confirmarDesactivar(row.original)}>
                <Trash2 className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        ),
      },
    ];

  const abrirCreacion = () => {
    setEdicion(null);
    form.reset({ paisId: "", codigo: "", nombre: "", activo: true });
    setAbierto(true);
  };
  const abrirEdicion = (provincia: Provincia) => {
    setEdicion(provincia);
    form.reset({
      paisId: provincia.paisId,
      codigo: provincia.codigo ?? "",
      nombre: provincia.nombre,
      activo: provincia.activo,
    });
    setAbierto(true);
  };
  const cerrarDrawer = () => {
    setAbierto(false);
    setEdicion(null);
  };
  const confirmarDesactivar = (provincia: Provincia) => {
    if (!window.confirm(`Se desactivara ${provincia.nombre}. Continuar?`)) return;
    desactivar.mutate(provincia.id);
  };

  const onSubmit = form.handleSubmit((values) => {
    const payload = { ...values, codigo: values.codigo || undefined };
    if (edicion) {
      actualizar.mutate({ id: edicion.id, payload });
      return;
    }
    crear.mutate(payload);
  });

  return (
    <section>
      <PageHeader
        contexto="FARO / Catalogos"
        titulo="Provincias"
        descripcion="Administra las provincias del sistema"
        accion={<button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white" onClick={abrirCreacion}><Plus className="h-4 w-4" /> Nueva provincia</button>}
      />

      <FilterBar>
        <div className="md:col-span-5"><input className="w-full rounded-lg border px-3 py-2 text-sm" placeholder="Buscar por codigo o nombre" value={busqueda} onChange={(e)=>{setPagina(1);setBusqueda(e.target.value);}} /></div>
        <div className="md:col-span-3">
          <select className="w-full rounded-lg border px-3 py-2 text-sm" value={paisId} onChange={(e)=>{setPagina(1);setPaisId(e.target.value);}}>
            <option value="">Todos los paises</option>
            {paises.map((p: Pais) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
          </select>
        </div>
        <div className="md:col-span-2"><select className="w-full rounded-lg border px-3 py-2 text-sm" value={estado} onChange={(e)=>{setPagina(1);setEstado(e.target.value as EstadoFiltro);}}><option value="TODOS">Todos</option><option value="ACTIVOS">Activos</option><option value="INACTIVOS">Inactivos</option></select></div>
        <div className="md:col-span-2 md:text-right"><button className="rounded-lg border px-3 py-2 text-sm" onClick={()=>{setBusqueda("");setPaisId("");setEstado("TODOS");setPagina(1);}}>Limpiar</button></div>
      </FilterBar>

      {isLoading ? <p className="text-sm text-slate-500">Cargando...</p> : null}
      {isError ? (
        <p className="text-sm text-rose-600">{mensajeErrorApi(error)}</p>
      ) : null}
      {!isLoading && !isError && (data?.datos.length ?? 0) === 0 ? <EmptyState mensaje="No hay provincias cargadas." /> : null}
      {data && data.datos.length > 0 ? <DataTable columnas={columnas} datos={data.datos} /> : null}

      <FormDrawer abierto={abierto} titulo={edicion ? "Editar provincia" : "Nueva provincia"} descripcion="Completa los datos y guarda cambios." onCerrar={cerrarDrawer}>
        <form className="space-y-3" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium">Pais</label>
            <select className="w-full rounded-lg border px-3 py-2 text-sm" {...form.register("paisId")}>
              <option value="">Selecciona un pais</option>
              {paises.map((p) => <option key={p.id} value={p.id}>{p.nombre}</option>)}
            </select>
          </div>
          <div><label className="mb-1 block text-sm font-medium">Codigo</label><input className="w-full rounded-lg border px-3 py-2 text-sm" {...form.register("codigo")} /></div>
          <div><label className="mb-1 block text-sm font-medium">Nombre</label><input className="w-full rounded-lg border px-3 py-2 text-sm" {...form.register("nombre")} /></div>
          <label className="inline-flex items-center gap-2 text-sm"><input type="checkbox" {...form.register("activo")} /> Activo</label>
          <div className="flex justify-end gap-2"><button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={cerrarDrawer}>Cancelar</button><button type="submit" className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white">Guardar</button></div>
        </form>
      </FormDrawer>
    </section>
  );
}
