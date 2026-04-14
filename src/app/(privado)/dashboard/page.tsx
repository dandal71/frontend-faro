import { PageHeader } from "@/components/layout/page-header";

export default function DashboardPage() {
  return (
    <section>
      <PageHeader
        contexto="FARO / Inicio"
        titulo="Dashboard"
        descripcion="Panel inicial del producto FARO."
      />
      <div className="grid gap-3 md:grid-cols-3">
        <article className="rounded-xl border bg-white p-4">
          <h3 className="font-medium">Catalogos</h3>
          <p className="mt-1 text-sm text-slate-600">Paises, provincias y localidades.</p>
        </article>
        <article className="rounded-xl border bg-white p-4">
          <h3 className="font-medium">Compras</h3>
          <p className="mt-1 text-sm text-slate-600">Proximamente.</p>
        </article>
        <article className="rounded-xl border bg-white p-4">
          <h3 className="font-medium">Ventas</h3>
          <p className="mt-1 text-sm text-slate-600">Proximamente.</p>
        </article>
      </div>
    </section>
  );
}
