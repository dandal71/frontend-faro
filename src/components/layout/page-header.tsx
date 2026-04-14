import { ReactNode } from "react";

type Props = {
  contexto: string;
  titulo: string;
  descripcion: string;
  accion?: ReactNode;
};

export function PageHeader({ contexto, titulo, descripcion, accion }: Props) {
  return (
    <header className="mb-4 flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs text-slate-500">{contexto}</p>
        <h1 className="text-2xl font-semibold tracking-tight">{titulo}</h1>
        <p className="mt-1 text-sm text-slate-600">{descripcion}</p>
      </div>
      {accion}
    </header>
  );
}
