import { cn } from "@/lib/utils/cn";

export function StatusBadge({ activo }: { activo: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex min-w-20 items-center justify-center rounded-full px-2 py-1 text-xs font-medium",
        activo ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-700",
      )}
    >
      {activo ? "Activo" : "Inactivo"}
    </span>
  );
}
