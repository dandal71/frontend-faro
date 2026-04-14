import { AppSidebar } from "@/components/layout/app-sidebar";
import { ProtectedLayout } from "@/features/auth/protected-layout";
import { ReactNode } from "react";

export default function LayoutPrivado({ children }: { children: ReactNode }) {
  return (
    <ProtectedLayout>
      <div className="min-h-screen md:flex">
        <AppSidebar />
        <main className="flex-1 p-3 md:p-6">{children}</main>
      </div>
    </ProtectedLayout>
  );
}
