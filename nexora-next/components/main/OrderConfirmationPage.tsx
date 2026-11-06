"use client";

import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import { useOrder } from "@/hooks/useOrder";

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

export default function OrderConfirmationPage({ orderId }: { orderId: number }) {
  const { isAuthenticated, isLoading } = useAuth();
  const orderQuery = useOrder(orderId, isAuthenticated);
  const order = orderQuery.data?.data.order;

  if (isLoading || orderQuery.isLoading) {
    return <p className="mx-auto max-w-3xl px-4 py-16 text-slate-600">Đang tải đơn hàng...</p>;
  }
  if (!isAuthenticated || orderQuery.isError) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center" role="alert">
        <h1 className="text-xl font-bold">Không thể tải đơn hàng</h1>
        <p className="mt-2 text-slate-600">
          {orderQuery.error?.message ?? "Vui lòng đăng nhập bằng tài khoản đã đặt đơn."}
        </p>
        <Link className="mt-5 inline-block underline" href="/cart">Về giỏ hàng</Link>
      </section>
    );
  }
  if (!order) return null;

  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="font-semibold text-emerald-800">Đặt hàng thành công</p>
        <h1 className="mt-2 text-2xl font-bold text-slate-900">
          Đơn hàng {order.order_code}
        </h1>
        <p className="mt-2 text-sm text-slate-700">
          Trạng thái: {order.status} · Thanh toán: {order.payment?.status ?? "pending"}
        </p>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 p-5">
        <h2 className="font-bold">Thông tin giao hàng</h2>
        <p className="mt-2 text-sm">{order.recipient_name} · {order.recipient_phone}</p>
        <p className="text-sm text-slate-600">
          {order.shipping_address.address_line}, {order.shipping_address.ward},{" "}
          {order.shipping_address.district}, {order.shipping_address.province}
        </p>
        <p className="mt-2 text-sm">Phương thức: {order.shipping_method_name}</p>
        <p className="text-sm">Thanh toán: {order.payment?.method}</p>
      </div>

      <div className="mt-6 rounded-2xl border border-slate-200 p-5">
        <h2 className="font-bold">Chi tiết đơn hàng</h2>
        <ul className="mt-4 divide-y divide-slate-200">
          {order.items.map((item) => (
            <li className="flex justify-between gap-4 py-3 text-sm" key={`${item.sku}-${item.quantity}`}>
              <span>{item.product_name} × {item.quantity}</span>
              <strong className="shrink-0">{currency.format(Number(item.line_total))}</strong>
            </li>
          ))}
        </ul>
        <dl className="space-y-2 border-t border-slate-200 pt-4 text-sm">
          <div className="flex justify-between"><dt>Tạm tính</dt><dd>{currency.format(Number(order.subtotal))}</dd></div>
          <div className="flex justify-between"><dt>Giảm giá</dt><dd>-{currency.format(Number(order.discount_amount))}</dd></div>
          <div className="flex justify-between"><dt>Giao hàng</dt><dd>{currency.format(Number(order.shipping_fee))}</dd></div>
          <div className="flex justify-between border-t border-slate-200 pt-3 font-bold">
            <dt>Tổng thanh toán</dt><dd>{currency.format(Number(order.total_amount))}</dd>
          </div>
        </dl>
      </div>
      <Link className="mt-6 inline-block font-semibold underline" href="/">Tiếp tục mua sắm</Link>
    </section>
  );
}
