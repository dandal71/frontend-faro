/* eslint-disable react-hooks/incompatible-library */
"use client";

import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { cn } from "@/lib/utils/cn";

type Alineacion = "izquierda" | "derecha" | "centro";

export type ColumnaFaro<T> = ColumnDef<T> & {
  meta?: { alineacion?: Alineacion };
};

function claseAlineacion(alineacion?: Alineacion) {
  if (alineacion === "derecha") return "text-right";
  if (alineacion === "centro") return "text-center";
  return "text-left";
}

export function DataTable<T>({
  columnas,
  datos,
}: {
  columnas: ColumnaFaro<T>[];
  datos: T[];
}) {
  const tabla = useReactTable({
    data: datos,
    columns: columnas,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <div className="overflow-x-auto rounded-xl border bg-white">
      <table className="w-full text-sm">
        <thead className="bg-slate-50">
          {tabla.getHeaderGroups().map((grupo) => (
            <tr key={grupo.id}>
              {grupo.headers.map((header) => (
                <th key={header.id} className="px-3 py-3 text-center font-semibold">
                  {header.isPlaceholder
                    ? null
                    : flexRender(header.column.columnDef.header, header.getContext())}
                </th>
              ))}
            </tr>
          ))}
        </thead>
        <tbody>
          {tabla.getRowModel().rows.map((fila) => (
            <tr key={fila.id} className="border-t">
              {fila.getVisibleCells().map((celda) => {
                const alineacion = (celda.column.columnDef.meta as { alineacion?: Alineacion } | undefined)
                  ?.alineacion;
                return (
                  <td key={celda.id} className={cn("px-3 py-2", claseAlineacion(alineacion))}>
                    {flexRender(celda.column.columnDef.cell, celda.getContext())}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
