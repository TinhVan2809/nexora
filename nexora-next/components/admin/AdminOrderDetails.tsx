"use client";

import Link from "next/link";
import { useState } from "react";
import { RiArrowLeftLine, RiLoader4Line } from "@remixicon/react";
import { useAdminOrder, useUpdateAdminOrderStatus } from "@/hooks/useOrder";
import type { OrderStatus } from "@/services/type";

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
  return_requested: "Yêu cầu trả hàng",
  returned: "Đã trả hàng",
};

const nextStatuses: Partial<Record<OrderStatus, OrderStatus[]>> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["processing", "cancelled"],
  processing: ["shipped"],
  shipped: ["delivered", "return_requested"],
  delivered: ["return_requested"],
  return_requested: ["returned"],
};

function formatDate(value: string) {
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(value.replace(" ", "T")));
}

export default function AdminOrderDetails({ orderId }: { orderId: number }) {
  const orderQuery = useAdminOrder(orderId);
  const updateStatus = useUpdateAdminOrderStatus();
  const [note, setNote] = useState("");
  const order = orderQuery.data?.data.order;

  if (orderQuery.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white p-12 text-slate-500">
        <RiLoader4Line className="animate-spin" size={20} />
        Đang tải chi tiết đơn hàng...
      </div>
    );
  }
  if (orderQuery.isError || !order) {
    return (
      <div role="alert" className="rounded-xl bg-rose-50 p-5 text-rose-800">
        Không thể tải đơn hàng: {orderQuery.error?.message ?? "Không tìm thấy đơn hàng."}
        <Link className="ml-3 font-semibold underline" href="/orders-management">
          Quay lại danh sách
        </Link>
      </div>
    );
  }

  const actions = nextStatuses[order.status] ?? [];
  const address = order.shipping_address;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div>
        <Link
          href="/orders-management"
          className="inline-flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-900"
        >
          <RiArrowLeftLine size={17} />
          Danh sách đơn hàng
        </Link>
        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm text-slate-500">Chi tiết đơn hàng</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">{order.order_code}</h1>
          </div>
          <span className="w-fit rounded-full bg-slate-100 px-3 py-1.5 text-sm font-semibold text-slate-700">
            {statusLabels[order.status]}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Sản phẩm</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {order.items.map((item, index) => (
                <article className="flex justify-between gap-4 py-4 first:pt-0 last:pb-0" key={`${item.sku}-${index}`}>
                  <div>
                    <p className="font-semibold text-slate-800">{item.product_name}</p>
                    <p className="mt-1 text-xs text-slate-500">SKU: {item.sku}</p>
                    <p className="mt-1 text-sm text-slate-600">
                      {currency.format(Number(item.unit_price))} × {item.quantity}
                    </p>
                  </div>
                  <strong className="shrink-0 text-slate-900">
                    {currency.format(Number(item.line_total))}
                  </strong>
                </article>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Lịch sử trạng thái</h2>
            {order.history.length ? (
              <ol className="mt-4 space-y-4">
                {order.history.map((entry, index) => (
                  <li className="flex gap-3 text-sm" key={`${entry.created_at}-${index}`}>
                    <span className="mt-1.5 size-2 shrink-0 rounded-full bg-[#101820]" />
                    <div>
                      <p className="font-semibold text-slate-800">
                        {entry.from_status ? `${statusLabels[entry.from_status as OrderStatus] ?? entry.from_status} → ` : ""}
                        {statusLabels[entry.to_status] ?? entry.to_status}
                      </p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        {entry.actor_name} · {formatDate(entry.created_at)}
                      </p>
                      {entry.note && <p className="mt-1 text-slate-600">{entry.note}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="mt-3 text-sm text-slate-500">Chưa có cập nhật trạng thái.</p>
            )}
          </section>
        </div>

        <aside className="space-y-6">
          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Khách hàng</h2>
            <p className="mt-3 text-sm font-semibold">{order.customer_name}</p>
            <p className="mt-1 break-all text-sm text-slate-600">{order.customer_email}</p>
            {order.customer_phone && <p className="mt-1 text-sm text-slate-600">{order.customer_phone}</p>}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Giao hàng</h2>
            <p className="mt-3 text-sm font-semibold">{order.recipient_name} · {order.recipient_phone}</p>
            <p className="mt-1 text-sm leading-6 text-slate-600">
              {address.address_line}, {address.ward}, {address.district}, {address.province}
            </p>
            <p className="mt-3 text-sm text-slate-600">{order.shipping_method_name}</p>
            {order.note && <p className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-600">Ghi chú: {order.note}</p>}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-bold text-slate-900">Thanh toán</h2>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Tạm tính</dt><dd>{currency.format(Number(order.subtotal))}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Giảm giá</dt><dd>-{currency.format(Number(order.discount_amount))}</dd></div>
              <div className="flex justify-between gap-3"><dt className="text-slate-500">Giao hàng</dt><dd>{currency.format(Number(order.shipping_fee))}</dd></div>
              <div className="flex justify-between gap-3 border-t border-slate-200 pt-3 font-bold">
                <dt>Tổng cộng</dt><dd>{currency.format(Number(order.total_amount))}</dd>
              </div>
            </dl>
            {order.payments.map((payment, index) => (
              <div className="mt-4 rounded-lg bg-slate-50 p-3 text-sm" key={`${payment.method}-${index}`}>
                <p className="font-semibold">{payment.method} · {payment.status}</p>
                <p className="mt-1 text-slate-600">{currency.format(Number(payment.amount))}</p>
                {payment.transaction_ref && <p className="mt-1 break-all text-xs text-slate-500">Mã giao dịch: {payment.transaction_ref}</p>}
              </div>
            ))}
            <p className="mt-3 text-xs text-slate-500">Đặt lúc {formatDate(order.created_at)}</p>
          </section>

          {actions.length > 0 && (
            <section className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-bold text-slate-900">Cập nhật đơn hàng</h2>
              <label className="mt-3 block text-sm text-slate-600">
                Ghi chú (không bắt buộc)
                <textarea
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                  maxLength={500}
                  onChange={(event) => setNote(event.target.value)}
                  rows={2}
                  value={note}
                />
              </label>
              {updateStatus.isError && (
                <p role="alert" className="mt-3 text-sm text-rose-700">{updateStatus.error.message}</p>
              )}
              <div className="mt-4 grid gap-2">
                {actions.map((status) => (
                  <button
                    className={`rounded-lg px-3 py-2.5 text-sm font-semibold disabled:opacity-50 ${
                      status === "cancelled"
                        ? "border border-rose-200 text-rose-700 hover:bg-rose-50"
                        : "bg-[#101820] text-white hover:bg-slate-700"
                    }`}
                    disabled={updateStatus.isPending}
                    key={status}
                    onClick={() => updateStatus.mutate({ orderId, status, note })}
                    type="button"
                  >
                    {updateStatus.isPending && updateStatus.variables?.status === status
                      ? "Đang cập nhật..."
                      : statusLabels[status]}
                  </button>
                ))}
              </div>
            </section>
          )}
        </aside>
      </div>
    </div>
  );
}
