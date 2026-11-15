"use client";

import {
  RiArrowRightSLine,
  RiBox3Line,
  RiCheckLine,
  RiCloseLine,
  RiFileList3Line,
  RiHeartLine,
  RiHome5Line,
  RiLoader4Line,
  RiLogoutBoxRLine,
  RiMapPinLine,
  RiRefreshLine,
  RiShieldCheckLine,
  RiShoppingBagLine,
  RiTimeLine,
  RiTruckLine,
  RiUser3Line,
} from "@remixicon/react";
import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useCheckoutOptions, useCustomerOrders } from "@/hooks/useOrder";
import { authService } from "@/services/api";
import type { OrderStatus } from "@/services/type";

type ProfileSection = "overview" | "orders" | "personal" | "addresses";

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

const statusLabels: Record<OrderStatus, string> = {
  pending: "Chờ xác nhận",
  confirmed: "Đã xác nhận",
  processing: "Đang xử lý",
  shipped: "Đang giao",
  delivered: "Đã giao",
  cancelled: "Đã hủy",
  payment_failed: "Thanh toán lỗi",
  refunded: "Đã hoàn tiền",
  return_requested: "Đang yêu cầu trả hàng",
  returned: "Đã trả hàng",
};

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-neutral-100 text-neutral-700",
  confirmed: "bg-neutral-100 text-neutral-700",
  processing: "bg-neutral-100 text-neutral-700",
  shipped: "bg-neutral-100 text-neutral-700",
  delivered: "bg-neutral-100 text-neutral-700",
  cancelled: "bg-neutral-100 text-neutral-500",
  payment_failed: "bg-neutral-100 text-neutral-700",
  refunded: "bg-neutral-100 text-neutral-700",
  return_requested: "bg-neutral-100 text-neutral-700",
  returned: "bg-neutral-100 text-neutral-700",
};

const statusFilters: Array<{ label: string; statuses: OrderStatus[] }> = [
  { label: "Tất cả", statuses: [] },
  { label: "Chờ xử lý", statuses: ["pending", "confirmed", "processing"] },
  { label: "Đang giao", statuses: ["shipped"] },
  { label: "Đã giao", statuses: ["delivered"] },
  { label: "Đổi trả", statuses: ["return_requested", "returned", "refunded"] },
  { label: "Đã hủy", statuses: ["cancelled", "payment_failed"] },
];

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
  }).format(new Date(value.replace(" ", "T")));
}

function getInitials(name: string) {
  return name
    .trim()
    .split(/\s+/)
    .slice(-2)
    .map((part) => part[0]?.toLocaleUpperCase("vi"))
    .join("") || "N";
}

function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow: string;
  title: string;
  description?: string;
}) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.16em] text-neutral-500">
        {eyebrow}
      </p>
      <h1 className="mt-2 text-2xl font-semibold tracking-tight text-neutral-950 sm:text-3xl">
        {title}
      </h1>
      {description && <p className="mt-2 text-sm leading-6 text-neutral-500">{description}</p>}
    </div>
  );
}

export default function Profile() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, isLoading, refresh } = useAuth();
  const [section, setSection] = useState<ProfileSection>("overview");
  const [orderFilter, setOrderFilter] = useState("Tất cả");
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const selectedFilter = statusFilters.find((filter) => filter.label === orderFilter);
  const filteredStatuses = selectedFilter?.statuses.length
    ? selectedFilter.statuses
    : undefined;
  const ordersQuery = useCustomerOrders(filteredStatuses, 1, isAuthenticated);
  const addressesQuery = useCheckoutOptions(isAuthenticated);

  if (isLoading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center gap-2 text-sm text-neutral-500">
        <RiLoader4Line className="animate-spin" size={18} />
        Đang tải tài khoản...
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <section className="mx-auto flex min-h-[45vh] max-w-lg flex-col items-center justify-center px-5 text-center">
        <RiUser3Line size={32} className="text-neutral-400" />
        <h1 className="mt-4 text-xl font-semibold text-neutral-950">Đăng nhập để xem tài khoản</h1>
        <p className="mt-2 text-sm text-neutral-500">Quản lý đơn hàng, địa chỉ giao hàng và thông tin cá nhân của bạn.</p>
        <Link href="/auth/login" className="mt-6 rounded-lg bg-black px-5 py-3 text-sm font-semibold text-white hover:bg-neutral-800">
          Đăng nhập
        </Link>
      </section>
    );
  }

  const orders = ordersQuery.data?.data.orders ?? [];
  const statusCounts = ordersQuery.data?.data.statusCounts ?? {};
  const addresses = addressesQuery.data?.data.addresses ?? [];
  const profileFields = [user.full_name, user.email, user.phone, user.email_verified_at];
  const completion = Math.round((profileFields.filter(Boolean).length / profileFields.length) * 100);

  async function logout() {
    if (!window.confirm("Bạn có chắc muốn đăng xuất khỏi tài khoản?")) return;
    setIsLoggingOut(true);
    try {
      await authService.logout();
      await queryClient.clear();
      await refresh();
      router.replace("/auth/login");
    } catch (error) {
      setIsLoggingOut(false);
      window.alert(error instanceof Error ? error.message : "Không thể đăng xuất. Vui lòng thử lại.");
    }
  }

  function showOrders(filter = "Tất cả") {
    setOrderFilter(filter);
    setSection("orders");
  }

  const navGroups = [
    {
      title: "Tài khoản",
      items: [
        { id: "overview" as const, label: "Tổng quan", icon: RiHome5Line, count: undefined },
        { id: "personal" as const, label: "Thông tin cá nhân", icon: RiUser3Line, count: undefined },
        { id: "addresses" as const, label: "Sổ địa chỉ", icon: RiMapPinLine, count: undefined },
      ],
    },
    {
      title: "Mua sắm",
      items: [
        { id: "orders" as const, label: "Đơn hàng", icon: RiFileList3Line, count: ordersQuery.data?.data.pagination.total },
      ],
    },
  ];

  return (
    <main className="min-h-screen bg-[#f7f7f7] pb-12 text-neutral-950">
      <div className="mx-auto max-w-360 px-4 py-6 sm:px-6 lg:px-10 lg:py-10">
        <div className="mb-7">
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-neutral-500">Nexora / Tài khoản</p>
        </div>

        <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)] xl:gap-9">
          <aside className="rounded-xl border border-neutral-200 bg-white p-3 lg:sticky lg:top-24">
            <div className="flex items-center gap-3 border-b border-neutral-100 px-2 py-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-sm font-semibold text-white">
                {getInitials(user.full_name)}
              </div>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.full_name}</p>
                <p className="mt-0.5 truncate text-xs text-neutral-500">{user.email}</p>
              </div>
            </div>

            <nav aria-label="Điều hướng tài khoản" className="grid grid-cols-2 gap-1 py-3 sm:grid-cols-4 lg:grid-cols-1">
              {navGroups.map((group) => (
                <div className="contents lg:block" key={group.title}>
                  <p className="hidden px-3 pb-2 pt-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-neutral-400 lg:block">
                    {group.title}
                  </p>
                  {group.items.map(({ id, label, icon: Icon, count }) => (
                    <button
                      aria-current={section === id ? "page" : undefined}
                      className={`flex min-h-10 w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-xs font-medium transition sm:gap-2.5 sm:text-sm ${
                        section === id
                          ? "bg-neutral-950 text-white"
                          : "text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
                      }`}
                      key={id}
                      onClick={() => setSection(id)}
                      type="button"
                    >
                      <Icon className="shrink-0" size={17} />
                      <span className="flex-1">{label}</span>
                      {count !== undefined && count > 0 && (
                        <span className={`text-xs ${section === id ? "text-white/70" : "text-neutral-400"}`}>
                          {count}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </nav>

            <div className="border-t border-neutral-100 pt-3">
              <Link
                href="/cart"
                className="flex min-h-10 items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-neutral-950"
              >
                <RiShoppingBagLine size={17} />
                Giỏ hàng
                <RiArrowRightSLine className="ml-auto" size={17} />
              </Link>
              <button
                className="mt-1 flex min-h-10 w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium text-neutral-500 hover:bg-neutral-100 hover:text-neutral-950 disabled:opacity-50"
                disabled={isLoggingOut}
                onClick={() => void logout()}
                type="button"
              >
                {isLoggingOut ? <RiLoader4Line className="animate-spin" size={17} /> : <RiLogoutBoxRLine size={17} />}
                Đăng xuất
              </button>
            </div>
          </aside>

          <div className="min-w-0 space-y-6">
            {section === "overview" && (
              <>
                <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
                  <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-center gap-4">
                      <div className="flex size-16 shrink-0 items-center justify-center rounded-full bg-neutral-950 text-xl font-semibold text-white sm:size-19">
                        {getInitials(user.full_name)}
                      </div>
                      <div>
                        <p className="text-sm text-neutral-500">Chào mừng trở lại,</p>
                        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">{user.full_name}</h1>
                        <p className="mt-1 text-xs text-neutral-500">Khách hàng Nexora · Mã tài khoản #{user.id}</p>
                      </div>
                    </div>
                    <button
                      onClick={() => setSection("personal")}
                      className="inline-flex min-h-10 items-center justify-center gap-2 self-start rounded-lg border border-neutral-300 px-4 text-sm font-semibold hover:border-neutral-950 sm:self-auto"
                      type="button"
                    >
                      Chỉnh sửa hồ sơ
                      <RiArrowRightSLine size={17} />
                    </button>
                  </div>
                  <div className="mt-7 border-t border-neutral-100 pt-5">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-medium text-neutral-700">Mức độ hoàn thiện hồ sơ</span>
                      <span className="font-semibold">{completion}%</span>
                    </div>
                    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-neutral-100">
                      <div className="h-full rounded-full bg-black transition-all" style={{ width: `${completion}%` }} />
                    </div>
                  </div>
                </section>

                <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500">Mua sắm của tôi</p>
                      <h2 className="mt-1 text-lg font-semibold">Theo dõi đơn hàng</h2>
                    </div>
                    <button
                      type="button"
                      aria-label="Làm mới đơn hàng"
                      disabled={ordersQuery.isFetching}
                      onClick={() => void ordersQuery.refetch()}
                      className="rounded-lg border border-neutral-200 p-2 text-neutral-600 hover:bg-neutral-50 disabled:opacity-50"
                    >
                      <RiRefreshLine className={ordersQuery.isFetching ? "animate-spin" : ""} size={18} />
                    </button>
                  </div>
                  <div className="mt-5 grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-6">
                    {[
                      { label: "Chờ xử lý", icon: RiTimeLine, filter: "Chờ xử lý", count: ["pending", "confirmed", "processing"].reduce((sum, key) => sum + (statusCounts[key as OrderStatus] ?? 0), 0) },
                      { label: "Đang giao", icon: RiTruckLine, filter: "Đang giao", count: statusCounts.shipped ?? 0 },
                      { label: "Đã giao", icon: RiCheckLine, filter: "Đã giao", count: statusCounts.delivered ?? 0 },
                      { label: "Đổi trả", icon: RiRefreshLine, filter: "Đổi trả", count: (statusCounts.return_requested ?? 0) + (statusCounts.returned ?? 0) + (statusCounts.refunded ?? 0) },
                      { label: "Đã hủy", icon: RiCloseLine, filter: "Đã hủy", count: (statusCounts.cancelled ?? 0) + (statusCounts.payment_failed ?? 0) },
                      { label: "Tất cả đơn", icon: RiBox3Line, filter: "Tất cả", count: ordersQuery.data?.data.pagination.total ?? 0 },
                    ].map(({ label, icon: Icon, filter, count }) => (
                      <button
                        key={label}
                        onClick={() => showOrders(filter)}
                        className="group flex min-h-24 flex-col items-start justify-between rounded-lg border border-neutral-200 p-3 text-left transition hover:border-neutral-950 hover:bg-neutral-50"
                        type="button"
                      >
                        <div className="flex w-full items-center justify-between">
                          <Icon className="text-neutral-600 group-hover:text-black" size={19} />
                          <span className="text-lg font-semibold">{count}</span>
                        </div>
                        <span className="text-xs font-medium text-neutral-600">{label}</span>
                      </button>
                    ))}
                  </div>
                </section>

                <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(280px,0.8fr)]">
                  <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500">Cập nhật gần đây</p>
                        <h2 className="mt-1 text-lg font-semibold">Đơn hàng mới nhất</h2>
                      </div>
                      <button className="text-sm font-semibold underline underline-offset-4" onClick={() => showOrders()} type="button">
                        Xem tất cả
                      </button>
                    </div>
                    {ordersQuery.isError ? (
                      <div className="mt-5 rounded-lg bg-neutral-50 p-4 text-sm text-neutral-600">
                        Không thể tải đơn hàng. {ordersQuery.error.message}
                        <button className="ml-2 font-semibold underline" onClick={() => void ordersQuery.refetch()} type="button">Thử lại</button>
                      </div>
                    ) : ordersQuery.isLoading ? (
                      <div className="mt-6 flex items-center gap-2 text-sm text-neutral-500">
                        <RiLoader4Line className="animate-spin" size={17} /> Đang tải đơn hàng...
                      </div>
                    ) : orders.length ? (
                      <div className="mt-4 divide-y divide-neutral-100">
                        {orders.slice(0, 3).map((order) => (
                          <article className="py-4 first:pt-2 last:pb-0" key={order.id}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <Link href={`/orders/${order.id}/confirmation`} className="text-sm font-semibold hover:underline">
                                Đơn hàng {order.order_code}
                              </Link>
                              <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[order.status]}`}>
                                {statusLabels[order.status]}
                              </span>
                            </div>
                            <p className="mt-2 line-clamp-1 text-sm text-neutral-600">
                              {order.items.map((item) => `${item.product_name} × ${item.quantity}`).join(" · ")}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-neutral-500">
                              <span>{formatDate(order.created_at)} · {order.payment_method ?? "Chưa có thanh toán"}</span>
                              <strong className="text-sm text-neutral-950">{currency.format(Number(order.total_amount))}</strong>
                            </div>
                          </article>
                        ))}
                      </div>
                    ) : (
                      <div className="mt-5 rounded-lg bg-neutral-50 px-4 py-8 text-center">
                        <RiBox3Line className="mx-auto text-neutral-400" size={26} />
                        <p className="mt-2 text-sm font-medium">Bạn chưa có đơn hàng</p>
                        <Link className="mt-3 inline-block text-sm font-semibold underline underline-offset-4" href="/">Khám phá sản phẩm</Link>
                      </div>
                    )}
                  </section>

                  <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
                    <p className="text-xs font-semibold uppercase tracking-[0.15em] text-neutral-500">Tài khoản</p>
                    <h2 className="mt-1 text-lg font-semibold">Thông tin & bảo mật</h2>
                    <div className="mt-5 space-y-4">
                      <div className="flex items-start gap-3">
                        {user.email_verified_at ? (
                          <RiCheckLine className="mt-0.5 text-neutral-900" size={18} />
                        ) : (
                          <RiCloseLine className="mt-0.5 text-neutral-400" size={18} />
                        )}
                        <div>
                          <p className="text-sm font-medium">Email</p>
                          <p className="mt-0.5 text-xs text-neutral-500">
                            {user.email_verified_at ? "Đã xác thực" : "Chưa xác thực"}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start gap-3">
                        {user.phone ? (
                          <RiCheckLine className="mt-0.5 text-neutral-900" size={18} />
                        ) : (
                          <RiCloseLine className="mt-0.5 text-neutral-400" size={18} />
                        )}
                        <div>
                          <p className="text-sm font-medium">Số điện thoại</p>
                          <p className="mt-0.5 text-xs text-neutral-500">{user.phone || "Chưa bổ sung"}</p>
                        </div>
                      </div>
                    </div>
                    <button
                      className="mt-5 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4"
                      onClick={() => setSection("personal")}
                      type="button"
                    >
                      Quản lý thông tin <RiArrowRightSLine size={17} />
                    </button>
                  </section>
                </div>

                <section className="grid gap-3 sm:grid-cols-3">
                  {[
                    { title: "Sổ địa chỉ", detail: addressesQuery.data?.data.addresses.length ?? 0, caption: "địa chỉ đã lưu", icon: RiMapPinLine, section: "addresses" as const },
                    { title: "Giỏ hàng", detail: "Nexora", caption: "Tiếp tục mua sắm", icon: RiShoppingBagLine, href: "/cart" },
                    { title: "Yêu thích", detail: "Khám phá", caption: "Tìm sản phẩm phù hợp", icon: RiHeartLine, href: "/" },
                  ].map(({ title, detail, caption, icon: Icon, section: targetSection, href }) => {
                    const content = (
                      <>
                        <span className="flex size-10 items-center justify-center rounded-lg border border-neutral-200"><Icon size={19} /></span>
                        <span className="mt-4 block text-sm font-semibold">{title}</span>
                        <span className="mt-1 block text-xl font-semibold">{detail}</span>
                        <span className="mt-1 block text-xs text-neutral-500">{caption}</span>
                      </>
                    );
                    return href ? (
                      <Link key={title} className="rounded-xl border border-neutral-200 bg-white p-4 transition hover:border-neutral-950 sm:p-5" href={href}>{content}</Link>
                    ) : (
                      <button key={title} className="rounded-xl border border-neutral-200 bg-white p-4 text-left transition hover:border-neutral-950 sm:p-5" onClick={() => setSection(targetSection ?? "addresses")} type="button">{content}</button>
                    );
                  })}
                </section>
              </>
            )}

            {section === "personal" && (
              <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
                <SectionTitle eyebrow="Tài khoản" title="Thông tin cá nhân" description="Thông tin hồ sơ hiện được dùng để nhận diện tài khoản của bạn." />
                <div className="mt-7 grid gap-5 sm:grid-cols-2">
                  {[
                    ["Họ và tên", user.full_name],
                    ["Email", user.email],
                    ["Số điện thoại", user.phone || "Chưa bổ sung"],
                    ["Mã tài khoản", `#${user.id}`],
                  ].map(([label, value]) => (
                    <div className="border-b border-neutral-100 pb-4" key={label}>
                      <p className="text-xs text-neutral-500">{label}</p>
                      <p className="mt-2 text-sm font-medium">{value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-6 rounded-lg bg-neutral-50 p-4 text-sm leading-6 text-neutral-600">
                  Để bảo vệ tài khoản, việc cập nhật email, số điện thoại và xác minh OTP cần được thực hiện qua quy trình bảo mật. Chức năng chỉnh sửa hồ sơ chưa được bật.
                </div>
              </section>
            )}

            {section === "addresses" && (
              <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
                <SectionTitle eyebrow="Tài khoản" title="Sổ địa chỉ" description="Các địa chỉ giao hàng đã lưu trong tài khoản." />
                {addressesQuery.isError ? (
                  <div className="mt-6 rounded-lg bg-neutral-50 p-4 text-sm text-neutral-600">
                    Không thể tải địa chỉ. {addressesQuery.error.message}
                    <button className="ml-2 font-semibold underline" onClick={() => void addressesQuery.refetch()} type="button">Thử lại</button>
                  </div>
                ) : addressesQuery.isLoading ? (
                  <div className="mt-6 flex items-center gap-2 text-sm text-neutral-500">
                    <RiLoader4Line className="animate-spin" size={17} /> Đang tải địa chỉ...
                  </div>
                ) : addresses.length ? (
                  <div className="mt-6 grid gap-3 md:grid-cols-2">
                    {addresses.map((address) => (
                      <article className="rounded-lg border border-neutral-200 p-4" key={address.id}>
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-sm font-semibold">{address.recipient_name}</p>
                            <p className="mt-1 text-xs text-neutral-500">{address.phone}</p>
                          </div>
                          {address.is_default && <span className="rounded-full bg-neutral-100 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide">Mặc định</span>}
                        </div>
                        <p className="mt-3 text-sm leading-6 text-neutral-600">
                          {address.address_line}, {address.ward}, {address.district}, {address.province}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-lg bg-neutral-50 p-7 text-center">
                    <RiMapPinLine className="mx-auto text-neutral-400" size={26} />
                    <p className="mt-2 text-sm font-medium">Bạn chưa lưu địa chỉ nào</p>
                    <p className="mt-1 text-xs text-neutral-500">Bạn có thể thêm địa chỉ khi thanh toán.</p>
                  </div>
                )}
                <Link href="/checkout" className="mt-5 inline-flex min-h-10 items-center rounded-lg bg-black px-4 text-sm font-semibold text-white hover:bg-neutral-800">
                  Thêm / chọn địa chỉ khi thanh toán
                </Link>
              </section>
            )}

            {section === "orders" && (
              <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-7">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                  <SectionTitle eyebrow="Mua sắm" title="Đơn hàng của tôi" description="Xem trạng thái và thông tin các đơn hàng gần đây." />
                  <button
                    className="inline-flex min-h-9 items-center gap-2 self-start rounded-lg border border-neutral-200 px-3 text-xs font-semibold hover:bg-neutral-50 sm:self-auto"
                    disabled={ordersQuery.isFetching}
                    onClick={() => void ordersQuery.refetch()}
                    type="button"
                  >
                    <RiRefreshLine className={ordersQuery.isFetching ? "animate-spin" : ""} size={15} />
                    Làm mới
                  </button>
                </div>
                <div className="-mx-1 mt-6 flex gap-2 overflow-x-auto px-1 pb-1">
                  {statusFilters.map((filter) => (
                    <button
                      className={`shrink-0 rounded-full border px-4 py-2 text-xs font-semibold transition ${
                        orderFilter === filter.label
                          ? "border-black bg-black text-white"
                          : "border-neutral-200 text-neutral-600 hover:border-neutral-400"
                      }`}
                      key={filter.label}
                      onClick={() => setOrderFilter(filter.label)}
                      type="button"
                    >
                      {filter.label}
                    </button>
                  ))}
                </div>
                {ordersQuery.isError ? (
                  <div className="mt-6 rounded-lg bg-neutral-50 p-4 text-sm text-neutral-600" role="alert">
                    Không thể tải đơn hàng: {ordersQuery.error.message}
                    <button className="ml-2 font-semibold underline" onClick={() => void ordersQuery.refetch()} type="button">Thử lại</button>
                  </div>
                ) : ordersQuery.isLoading ? (
                  <div className="mt-6 flex items-center gap-2 text-sm text-neutral-500">
                    <RiLoader4Line className="animate-spin" size={17} /> Đang tải đơn hàng...
                  </div>
                ) : orders.length ? (
                  <div className="mt-5 divide-y divide-neutral-100">
                    {orders.map((order) => (
                      <article className="py-5 first:pt-2" key={order.id}>
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-neutral-100 pb-3">
                          <div>
                            <p className="text-sm font-semibold">{order.order_code}</p>
                            <p className="mt-1 text-xs text-neutral-500">{formatDate(order.created_at)} · {order.payment_method ?? "Chưa có thanh toán"}</p>
                          </div>
                          <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[order.status]}`}>
                            {statusLabels[order.status]}
                          </span>
                        </div>
                        <div className="py-3">
                          {order.items.map((item, index) => (
                            <div className="flex justify-between gap-3 py-1.5 text-sm" key={`${item.sku}-${index}`}>
                              <span className="text-neutral-600">{item.product_name} <span className="text-neutral-400">× {item.quantity}</span></span>
                              <span className="shrink-0 font-medium">{currency.format(Number(item.line_total))}</span>
                            </div>
                          ))}
                        </div>
                        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-neutral-100 pt-3">
                          <p className="text-xs text-neutral-500">{order.shipping_method_name ?? "Giao hàng"} · {order.payment_status ?? "Chờ thanh toán"}</p>
                          <div className="flex items-center gap-4">
                            <p className="text-sm">Tổng <strong className="ml-1">{currency.format(Number(order.total_amount))}</strong></p>
                            <Link className="inline-flex items-center gap-1 text-xs font-semibold underline underline-offset-4" href={`/orders/${order.id}/confirmation`}>
                              Chi tiết <RiArrowRightSLine size={15} />
                            </Link>
                          </div>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <div className="mt-6 rounded-lg bg-neutral-50 px-4 py-10 text-center">
                    <RiBox3Line className="mx-auto text-neutral-400" size={28} />
                    <p className="mt-2 text-sm font-medium">Không có đơn hàng trong mục này</p>
                    <Link className="mt-3 inline-block text-sm font-semibold underline underline-offset-4" href="/">Tiếp tục mua sắm</Link>
                  </div>
                )}
              </section>
            )}

            <footer className="flex items-center justify-between px-1 text-xs text-neutral-400">
              <span>Nexora · Trung tâm tài khoản</span>
              <span className="inline-flex items-center gap-1"><RiShieldCheckLine size={14} /> Kết nối bảo mật</span>
            </footer>
          </div>
        </div>
      </div>
    </main>
  );
}
