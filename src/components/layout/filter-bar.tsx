import { ReactNode } from "react";

export function FilterBar({ children }: { children: ReactNode }) {
  return (
    <section className="mb-4 rounded-xl border bg-white p-3 shadow-sm">
      <div className="grid grid-cols-1 gap-2 md:grid-cols-12">{children}</div>
    </section>
  );
}
