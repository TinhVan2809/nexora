
import { requireUserRole } from "@/lib/requireUserRole";
import AdminDashboardShell from "@/components/admin/AdminDashboardShell";
import type { ReactNode } from "react";

export const instant = false;

export default async function AdminLayout({ children }: { children: ReactNode }) {
  await requireUserRole("admin");

  return (
    <AdminDashboardShell>{children}</AdminDashboardShell>
  );
}
