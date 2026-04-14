"use client";

import { Building2, Home, MapPinned, Map as MapIcon, Navigation } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils/cn";

const opciones = [
  { href: "/dashboard", label: "Dashboard", icon: Home },
  { href: "/paises", label: "Paises", icon: Building2 },
  { href: "/provincias", label: "Provincias", icon: MapIcon },
  { href: "/localidades", label: "Localidades", icon: MapPinned },
];

export function AppSidebar() {
  const pathname = usePathname();
  return (
    <aside className="w-full border-b bg-white px-3 py-3 md:w-64 md:border-b-0 md:border-r md:px-4 md:py-5">
      <div className="mb-4 flex items-center gap-2 px-2">
        <Navigation className="h-5 w-5 text-indigo-600" />
        <span className="font-semibold">FARO</span>
      </div>
      <nav className="grid grid-cols-2 gap-2 md:grid-cols-1">
        {opciones.map((opcion) => {
          const Icono = opcion.icon;
          const activa = pathname === opcion.href;
          return (
            <Link
              key={opcion.href}
              href={opcion.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm outline-none transition",
                "focus-visible:ring-2 focus-visible:ring-indigo-400",
                activa
                  ? "bg-indigo-50 font-medium text-indigo-700"
                  : "text-slate-700 hover:bg-slate-100",
              )}
            >
              <Icono className="h-4 w-4" />
              <span>{opcion.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
