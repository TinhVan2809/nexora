"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { RiArrowLeftSLine, RiArrowRightSLine, RiRefreshLine } from "@remixicon/react";
import { useAdminOrders } from "@/hooks/useOrder";
import type { OrderStatus } from "@/services/type";

const statusTabs: Array<{ value?: OrderStatus; label: string }> = [
  { label: "Tất cả" },
  { value: "pending", label: "Chờ xác nhận" },
  { value: "confirmed", label: "Đã xác nhận" },
  { value: "processing", label: "Đang xử lý" },
  { value: "shipped", label: "Đang giao" },
  { value: "delivered", label: "Đã giao" },
  { value: "cancelled", label: "Đã hủy" },
  { value: "payment_failed", label: "Thanh toán lỗi" },
  { value: "refunded", label: "Đã hoàn tiền" },
  { value: "return_requested", label: "Yêu cầu trả hàng" },
  { value: "returned", label: "Đã trả hàng" },
];

const statusStyles: Record<OrderStatus, string> = {
  pending: "bg-amber-100 text-amber-800",
  confirmed: "bg-blue-100 text-blue-800",
  processing: "bg-indigo-100 text-indigo-800",
  shipped: "bg-violet-100 text-violet-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-slate-200 text-slate-700",
  payment_failed: "bg-rose-100 text-rose-800",
  refunded: "bg-orange-100 text-orange-800",
  return_requested: "bg-yellow-100 text-yellow-900",
  returned: "bg-teal-100 text-teal-800",
};

const statusLabels = Object.fromEntries(
  statusTabs.filter((tab) => tab.value).map((tab) => [tab.value, tab.label]),
) as Record<OrderStatus, string>;

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value.replace(" ", "T")));
}

export default function AdminOrderManagement() {
  const [status, setStatus] = useState<OrderStatus | undefined>();
  const [page, setPage] = useState(1);
  const [notification, setNotification] = useState<{
    orderId?: number;
    orderCode?: string;
  } | null>(null);
  const ordersQuery = useAdminOrders(status, page);
  const result = ordersQuery.data?.data;

  useEffect(() => {
    const handleNewOrder = (event: Event) => {
      const customEvent = event as CustomEvent<{
        orderId?: number;
        orderCode?: string;
      }>;
      setNotification(customEvent.detail);
      setStatus(undefined);
      setPage(1);
    };

    window.addEventListener("nexora:admin-order-created", handleNewOrder);
    return () => window.removeEventListener("nexora:admin-order-created", handleNewOrder);
  }, []);

  function selectStatus(nextStatus?: OrderStatus) {
    setStatus(nextStatus);
    setPage(1);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-slate-500">Quản lý cửa hàng</p>
          <h1 className="mt-1 text-2xl font-bold text-slate-900">Đơn hàng</h1>
          <p className="mt-1 text-sm text-slate-500">
            Theo dõi đơn mới và cập nhật tiến độ xử lý.
          </p>
        </div>
        <button
          type="button"
          onClick={() => void ordersQuery.refetch()}
          disabled={ordersQuery.isFetching}
          className="inline-flex items-center justify-center gap-2 self-start rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
        >
          <RiRefreshLine className={ordersQuery.isFetching ? "animate-spin" : ""} size={18} />
          Làm mới
        </button>
      </header>

      {notification && (
        <div
          role="status"
          className="flex flex-col gap-3 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-900 sm:flex-row sm:items-center sm:justify-between"
        >
          <p>
            <strong>Có đơn hàng mới!</strong>{" "}
            {notification.orderCode ? `Mã đơn ${notification.orderCode}.` : "Danh sách đã được cập nhật."}
          </p>
          <div className="flex items-center gap-4">
            {notification.orderId && (
              <Link
                className="font-semibold underline"
                href={`/orders-management/${notification.orderId}`}
              >
                Xem chi tiết
              </Link>
            )}
            <button
              type="button"
              onClick={() => setNotification(null)}
              className="font-medium text-emerald-800"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white p-2">
        <div className="flex min-w-max gap-1" role="tablist" aria-label="Lọc đơn hàng theo trạng thái">
          {statusTabs.map((tab) => {
            const selected = status === tab.value;
            const count = tab.value
              ? result?.statusCounts[tab.value] ?? 0
              : result?.pagination.total;
            return (
              <button
                key={tab.label}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => selectStatus(tab.value)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  selected
                    ? "bg-[#101820] text-white"
                    : "text-slate-600 hover:bg-slate-100"
                }`}
              >
                {tab.label}
                <span className={`ml-2 rounded-full px-1.5 py-0.5 text-xs ${
                  selected ? "bg-white/15 text-white" : "bg-slate-100 text-slate-500"
                }`}>
                  {count ?? "—"}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {ordersQuery.isError && (
        <div role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-800">
          Không thể tải đơn hàng: {ordersQuery.error.message}
          <button
            className="ml-3 font-semibold underline"
            onClick={() => void ordersQuery.refetch()}
            type="button"
          >
            Thử lại
          </button>
        </div>
      )}

      {ordersQuery.isLoading ? (
        <div className="rounded-xl border border-slate-200 bg-white p-10 text-center text-slate-500">
          Đang tải danh sách đơn hàng...
        </div>
      ) : result?.orders.length ? (
        <>
          <div className="overflow-hidden rounded-xl border border-slate-200 bg-white">
            <div className="divide-y divide-slate-100">
              {result.orders.map((order) => (
                <article
                  key={order.id}
                  className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        href={`/orders-management/${order.id}`}
                        className="font-bold text-slate-900 hover:text-blue-700 hover:underline"
                      >
                        {order.order_code}
                      </Link>
                      <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[order.status]}`}>
                        {statusLabels[order.status]}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-sm text-slate-700">
                      {order.customer_name} · {order.customer_email}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatDate(order.created_at)} · {order.payment_method ?? "Chưa có thanh toán"}
                      {order.payment_status ? ` (${order.payment_status})` : ""}
                    </p>
                  </div>
                  <div className="flex items-center justify-between gap-4 sm:justify-end">
                    <strong className="whitespace-nowrap text-slate-900">
                      {currency.format(Number(order.total_amount))}
                    </strong>
                    <Link
                      href={`/orders-management/${order.id}`}
                      className="shrink-0 rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                    >
                      Xem chi tiết
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
          <footer className="flex items-center justify-between text-sm text-slate-500">
            <span>
              {result.pagination.total} đơn hàng · Trang {result.pagination.page} / {Math.max(result.pagination.totalPages, 1)}
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                aria-label="Trang trước"
                disabled={page <= 1 || ordersQuery.isFetching}
                onClick={() => setPage((current) => current - 1)}
                className="rounded-lg border border-slate-300 p-2 disabled:opacity-40"
              >
                <RiArrowLeftSLine size={18} />
              </button>
              <button
                type="button"
                aria-label="Trang sau"
                disabled={page >= result.pagination.totalPages || ordersQuery.isFetching}
                onClick={() => setPage((current) => current + 1)}
                className="rounded-lg border border-slate-300 p-2 disabled:opacity-40"
              >
                <RiArrowRightSLine size={18} />
              </button>
            </div>
          </footer>
        </>
      ) : !ordersQuery.isError ? (
        <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
          <h2 className="font-semibold text-slate-900">Chưa có đơn hàng</h2>
          <p className="mt-1 text-sm text-slate-500">
            Đơn hàng sẽ xuất hiện tại đây ngay khi khách đặt hàng.
          </p>
        </div>
      ) : null}
    </div>
  );
}
