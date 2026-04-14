export function EmptyState({ mensaje }: { mensaje: string }) {
  return (
    <div className="rounded-xl border border-dashed bg-white p-8 text-center text-sm text-slate-500">
      {mensaje}
    </div>
  );
}
