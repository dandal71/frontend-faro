"use client";

import { ReactNode, useEffect } from "react";

type Props = {
  abierto: boolean;
  titulo: string;
  descripcion?: string;
  onCerrar: () => void;
  children: ReactNode;
};

export function FormDrawer({ abierto, titulo, descripcion, onCerrar, children }: Props) {
  useEffect(() => {
    if (!abierto) return;
    const onKey = (evt: KeyboardEvent) => {
      if (evt.key === "Escape") onCerrar();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [abierto, onCerrar]);

  if (!abierto) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button className="absolute inset-0 bg-black/30" onClick={onCerrar} aria-label="Cerrar" />
      <aside className="relative h-full w-full max-w-xl overflow-y-auto border-l bg-white p-4 shadow-xl">
        <header className="mb-4">
          <h2 className="text-lg font-semibold">{titulo}</h2>
          {descripcion ? <p className="text-sm text-slate-600">{descripcion}</p> : null}
        </header>
        {children}
      </aside>
    </div>
  );
}
