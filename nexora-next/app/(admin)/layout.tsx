import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { requireUserRole } from "@/lib/requireUserRole";
import AdminDashboardShell from "@/components/admin/AdminDashboardShell";

async function AuthorizedAdminLayout({ children }: { children: ReactNode }) {
  await connection();
  await requireUserRole("admin");

  return <AdminDashboardShell>{children}</AdminDashboardShell>;
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense
      fallback={
        <div
          className="flex min-h-64 items-center justify-center text-sm text-slate-500"
          role="status"
        >
          Đang kiểm tra quyền truy cập...
        </div>
      }
    >
      <AuthorizedAdminLayout>{children}</AuthorizedAdminLayout>
    </Suspense>
  );
}
