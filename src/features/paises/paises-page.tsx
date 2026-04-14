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
import { mensajeErrorApi, paisesApi } from "@/lib/api";
import { esquemaPais } from "@/lib/validations/catalogo";
import type { Pais } from "@/types/catalogo";
import { z } from "zod";

type FormPais = z.infer<typeof esquemaPais>;
type EstadoFiltro = "TODOS" | "ACTIVOS" | "INACTIVOS";

export function PaisesPage() {
  const qc = useQueryClient();
  const [busqueda, setBusqueda] = useState("");
  const [estado, setEstado] = useState<EstadoFiltro>("TODOS");
  const [pagina, setPagina] = useState(1);
  const [abierto, setAbierto] = useState(false);
  const [edicion, setEdicion] = useState<Pais | null>(null);
  const busquedaDebounced = useDebounce(busqueda, 300);

  const form = useForm<FormPais>({
    resolver: zodResolver(esquemaPais),
    defaultValues: { codigo: "", nombre: "", activo: true },
  });

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["paises", busquedaDebounced, estado, pagina],
    queryFn: () =>
      paisesApi.listar({
        busqueda: busquedaDebounced || undefined,
        activo: estado === "TODOS" ? undefined : estado === "ACTIVOS",
        pagina,
        limite: 10,
      }),
  });

  const crear = useMutation({
    mutationFn: paisesApi.crear,
    onSuccess: () => {
      toast.success("Pais creado");
      qc.invalidateQueries({ queryKey: ["paises"] });
      cerrarDrawer();
    },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });

  const actualizar = useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: Partial<FormPais> }) =>
      paisesApi.actualizar(id, payload),
    onSuccess: () => {
      toast.success("Pais actualizado");
      qc.invalidateQueries({ queryKey: ["paises"] });
      cerrarDrawer();
    },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });

  const desactivar = useMutation({
    mutationFn: paisesApi.desactivar,
    onSuccess: () => {
      toast.success("Pais desactivado");
      qc.invalidateQueries({ queryKey: ["paises"] });
    },
    onError: (err: unknown) => toast.error(mensajeErrorApi(err)),
  });

  const columnas: ColumnDef<Pais>[] = [
      {
        accessorKey: "codigo",
        header: "Codigo",
        meta: { alineacion: "centro" },
        cell: ({ row }) => <span className="font-mono">{row.original.codigo}</span>,
      },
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
            <button
              className="rounded p-1 text-slate-600 hover:bg-slate-100"
              onClick={() => abrirEdicion(row.original)}
              aria-label="Editar"
            >
              <Pencil className="h-4 w-4" />
            </button>
            {row.original.activo ? (
              <button
                className="rounded p-1 text-rose-600 hover:bg-rose-50"
                onClick={() => confirmarDesactivar(row.original)}
                aria-label="Desactivar"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            ) : null}
          </div>
        ),
      },
    ];

  const abrirCreacion = () => {
    setEdicion(null);
    form.reset({ codigo: "", nombre: "", activo: true });
    setAbierto(true);
  };

  const abrirEdicion = (pais: Pais) => {
    setEdicion(pais);
    form.reset({ codigo: pais.codigo, nombre: pais.nombre, activo: pais.activo });
    setAbierto(true);
  };

  const cerrarDrawer = () => {
    setAbierto(false);
    setEdicion(null);
  };

  const confirmarDesactivar = (pais: Pais) => {
    if (!window.confirm(`Se desactivara ${pais.nombre}. Continuar?`)) return;
    desactivar.mutate(pais.id);
  };

  const onSubmit = form.handleSubmit((values) => {
    if (edicion) {
      actualizar.mutate({ id: edicion.id, payload: values });
      return;
    }
    crear.mutate(values);
  });

  const total = data?.total ?? 0;
  const totalPaginas = Math.max(1, Math.ceil(total / 10));

  return (
    <section>
      <PageHeader
        contexto="FARO / Catalogos"
        titulo="Paises"
        descripcion="Administra los paises del sistema"
        accion={
          <button className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white" onClick={abrirCreacion}>
            <Plus className="h-4 w-4" /> Nuevo pais
          </button>
        }
      />

      <FilterBar>
        <div className="md:col-span-6">
          <input className="w-full rounded-lg border px-3 py-2 text-sm" placeholder="Buscar por codigo o nombre" value={busqueda} onChange={(e) => { setPagina(1); setBusqueda(e.target.value); }} />
        </div>
        <div className="md:col-span-3">
          <select className="w-full rounded-lg border px-3 py-2 text-sm" value={estado} onChange={(e) => { setPagina(1); setEstado(e.target.value as EstadoFiltro); }}>
            <option value="TODOS">Todos</option>
            <option value="ACTIVOS">Activos</option>
            <option value="INACTIVOS">Inactivos</option>
          </select>
        </div>
        <div className="md:col-span-3 md:text-right">
          <button className="rounded-lg border px-3 py-2 text-sm" onClick={() => { setBusqueda(""); setEstado("TODOS"); setPagina(1); }}>
            Limpiar filtros
          </button>
        </div>
      </FilterBar>

      {isLoading ? <p className="text-sm text-slate-500">Cargando...</p> : null}
      {isError ? (
        <p className="text-sm text-rose-600">{mensajeErrorApi(error)}</p>
      ) : null}
      {!isLoading && !isError && (data?.datos.length ?? 0) === 0 ? (
        <EmptyState mensaje="No hay paises cargados." />
      ) : null}
      {data && data.datos.length > 0 ? <DataTable columnas={columnas} datos={data.datos} /> : null}

      <div className="mt-3 flex items-center justify-between text-sm">
        <span className="text-slate-600">Total: {total}</span>
        <div className="flex items-center gap-2">
          <button className="rounded border px-2 py-1 disabled:opacity-50" disabled={pagina <= 1} onClick={() => setPagina((p) => p - 1)}>Anterior</button>
          <span>Pagina {pagina} / {totalPaginas}</span>
          <button className="rounded border px-2 py-1 disabled:opacity-50" disabled={pagina >= totalPaginas} onClick={() => setPagina((p) => p + 1)}>Siguiente</button>
        </div>
      </div>

      <FormDrawer
        abierto={abierto}
        titulo={edicion ? "Editar pais" : "Nuevo pais"}
        descripcion="Completa los datos y guarda cambios."
        onCerrar={cerrarDrawer}
      >
        <form className="space-y-3" onSubmit={onSubmit}>
          <div>
            <label className="mb-1 block text-sm font-medium">Codigo</label>
            <input className="w-full rounded-lg border px-3 py-2 text-sm" autoFocus {...form.register("codigo")} />
            {form.formState.errors.codigo ? <p className="mt-1 text-xs text-rose-600">{form.formState.errors.codigo.message}</p> : null}
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Nombre</label>
            <input className="w-full rounded-lg border px-3 py-2 text-sm" {...form.register("nombre")} />
            {form.formState.errors.nombre ? <p className="mt-1 text-xs text-rose-600">{form.formState.errors.nombre.message}</p> : null}
          </div>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" {...form.register("activo")} />
            Activo
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className="rounded-lg border px-3 py-2 text-sm" onClick={cerrarDrawer}>
              Cancelar
            </button>
            <button type="submit" className="rounded-lg bg-indigo-600 px-3 py-2 text-sm font-medium text-white">
              Guardar
            </button>
          </div>
        </form>
      </FormDrawer>
    </section>
  );
}
