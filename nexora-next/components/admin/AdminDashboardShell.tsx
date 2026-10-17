"use client";

import {
  RiCloseLine,
  RiCoupon3Line,
  RiDashboardLine,
  RiFileList3Line,
  RiMenuLine,
  RiSettings3Line,
  RiShoppingBag3Line,
  RiUser3Line,
} from "@remixicon/react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";

const navigationItems = [
  { label: "Tổng quan", href: "/dashboard", icon: RiDashboardLine },
  { label: "Sản phẩm", href: "/products-management", icon: RiShoppingBag3Line },
  { label: "Đơn hàng", href: "/orders-management", icon: RiFileList3Line },
  { label: "Người dùng", href: "/users-management", icon: RiUser3Line },
  { label: "Voucher", href: "/vouchers-management", icon: RiCoupon3Line },
  { label: "Cài đặt", href: "/settings", icon: RiSettings3Line },
];

function Sidebar({
  isOpen,
  onNavigate,
}: {
  isOpen: boolean;
  onNavigate: () => void;
}) {
  const pathname = usePathname();

  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Đóng menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={onNavigate}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-white/10 bg-[#101820] text-white transition-transform duration-200 lg:sticky lg:top-0 lg:z-auto lg:h-screen lg:w-64 lg:shrink-0 lg:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-white/10 px-6">
          <Link
            href="/dashboard"
            className="flex items-center gap-3"
            onClick={onNavigate}
          >
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#FEE715] text-lg font-bold text-[#101820]">
              N
            </span>
            <span>
              <span className="block text-sm font-bold tracking-[0.18em]">NEXORA</span>
              <span className="block text-[10px] tracking-[0.14em] text-white/50">
                ADMIN PANEL
              </span>
            </span>
          </Link>
          <button
            type="button"
            aria-label="Đóng sidebar"
            className="rounded-lg p-2 text-white/70 hover:bg-white/10 lg:hidden"
            onClick={onNavigate}
          >
            <RiCloseLine size={21} />
          </button>
        </div>

        <nav aria-label="Điều hướng quản trị" className="flex-1 space-y-1 px-3 py-6">
          <p className="px-3 pb-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white/40">
            Quản lý cửa hàng
          </p>
          {navigationItems.map(({ label, href, icon: Icon }) => {
            const isActive =
              pathname === href ||
              (href !== "/" && pathname.startsWith(`${href}/`));

            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={isActive ? "page" : undefined}
                className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                  isActive
                    ? "bg-[#FEE715] font-semibold text-[#101820]"
                    : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon size={19} />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="m-4 rounded-xl border border-white/10 bg-white/5 p-4">
          <p className="text-xs font-semibold">Cần hỗ trợ?</p>
          <p className="mt-1 text-xs leading-5 text-white/50">
            Liên hệ đội ngũ hỗ trợ Nexora khi cần trợ giúp.
          </p>
        </div>
      </aside>
    </>
  );
}

export default function AdminDashboardShell({
  children,
}: {
  children: ReactNode;
}) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const closeSidebar = () => setIsSidebarOpen(false);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      <Sidebar isOpen={isSidebarOpen} onNavigate={closeSidebar} />

      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Mở menu"
              aria-expanded={isSidebarOpen}
              className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
              onClick={() => setIsSidebarOpen(true)}
            >
              <RiMenuLine size={22} />
            </button>
            <div>
              <p className="text-sm font-semibold">Khu vực quản trị</p>
              <p className="hidden text-xs text-slate-500 sm:block">
                Quản lý hoạt động cửa hàng Nexora
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">Quản trị viên</p>
              <p className="text-xs text-slate-500">Admin</p>
            </div>
            <div
              aria-hidden="true"
              className="flex size-10 items-center justify-center rounded-full bg-[#101820] text-sm font-semibold text-[#FEE715]"
            >
              A
            </div>
          </div>
        </header>

        <main className="p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
