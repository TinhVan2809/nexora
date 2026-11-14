"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { useGetCartItems } from "@/hooks/useProduct";
import { useCheckoutOptions, useCreateOrder, useOrderRecovery } from "@/hooks/useOrder";
import type { CreateOrderInput } from "@/services/type";
import { orderService } from "@/services/api";

const currency = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

type AddressForm = NonNullable<CreateOrderInput["newAddress"]>;

function subscribeToSessionStorage(callback: () => void) {
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

function getSavedAttemptSnapshot() {
  try {
    return sessionStorage.getItem("nexora-checkout-attempt");
  } catch (error) {
    console.error("Could not read the saved checkout attempt:", error);
    return null;
  }
}

function getAttemptKey(snapshot: string | null) {
  if (!snapshot) return null;
  try {
    const key = (JSON.parse(snapshot) as { key?: string }).key;
    return typeof key === "string" ? key : null;
  } catch {
    return null;
  }
}

const emptyAddress: AddressForm = {
  recipientName: "",
  phone: "",
  province: "",
  district: "",
  ward: "",
  addressLine: "",
};

function getIdempotencyKey(input: CreateOrderInput) {
  const serialized = JSON.stringify(input);
  const storageKey = "nexora-checkout-attempt";
  const previous = sessionStorage.getItem(storageKey);

  if (previous) {
    try {
      const saved = JSON.parse(previous) as { serialized: string; key: string };
      if (saved.serialized === serialized) return saved.key;
    } catch {
      sessionStorage.removeItem(storageKey);
    }
  }

  const key = crypto.randomUUID();
  sessionStorage.setItem(storageKey, JSON.stringify({ serialized, key }));
  return key;
}

export default function CheckoutPage() {
  const router = useRouter();
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const cartQuery = useGetCartItems(user?.id ?? null, isAuthenticated);
  const optionsQuery = useCheckoutOptions(isAuthenticated);
  const createOrder = useCreateOrder();
  const savedAttempt = useSyncExternalStore(
    subscribeToSessionStorage,
    getSavedAttemptSnapshot,
    () => null,
  );
  const savedIdempotencyKey = getAttemptKey(savedAttempt);
  const recoveryQuery = useOrderRecovery(savedIdempotencyKey);
  const [selectedAddress, setSelectedAddress] = useState("");
  const [selectedShippingMethod, setSelectedShippingMethod] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "bank_transfer">("cod");
  const [address, setAddress] = useState<AddressForm>(emptyAddress);
  const [couponCode, setCouponCode] = useState("");
  const [note, setNote] = useState("");

  const addresses = optionsQuery.data?.data.addresses ?? [];
  const shippingMethods = optionsQuery.data?.data.shippingMethods ?? [];
  const defaultAddress = addresses.find((item) => item.is_default) ?? addresses[0];
  const activeAddress = selectedAddress || String(defaultAddress?.id ?? "new");
  const activeShippingMethod = selectedShippingMethod || String(shippingMethods[0]?.id ?? "");
  const cart = cartQuery.data?.data;
  const inventoryIssue = cart?.items.some(
    (item) => !item.is_available || item.stock_quantity < item.quantity,
  ) ?? false;

  useEffect(() => {
    const order = recoveryQuery.data?.data.order;
    if (!order) return;
    sessionStorage.removeItem("nexora-checkout-attempt");
    router.replace(`/orders/${order.id}/confirmation`);
  }, [recoveryQuery.data, router]);
  const shippingMethod = shippingMethods.find(
    (method) => String(method.id) === activeShippingMethod,
  );
  const total = (cart?.total_amount ?? 0) + Number(shippingMethod?.fee ?? 0);

  function updateAddress(field: keyof AddressForm, value: string) {
    setAddress((current) => ({ ...current, [field]: value }));
  }

  async function submitOrder(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const shippingId = Number(activeShippingMethod);
    if (!Number.isSafeInteger(shippingId) || shippingId < 1) return;

    const input: CreateOrderInput = {
      cartSnapshot: cart!.items.map((item) => ({
        variantId: Number(item.variant_id),
        quantity: item.quantity,
        unitPrice: String(item.price),
      })),
      shippingMethodId: shippingId,
      paymentMethod,
      ...(activeAddress === "new"
        ? { newAddress: address }
        : { addressId: Number(activeAddress) }),
      ...(couponCode.trim() ? { couponCode: couponCode.trim() } : {}),
      ...(note.trim() ? { note: note.trim() } : {}),
    };

    const idempotencyKey = getIdempotencyKey(input);
    try {
      const result = await createOrder.mutateAsync({
        input,
        idempotencyKey,
      });
      sessionStorage.removeItem("nexora-checkout-attempt");
      router.push(`/orders/${result.data.order.id}/confirmation`);
    } catch {
      try {
        const recovered = await orderService.getByIdempotencyKey(idempotencyKey);
        if (recovered.data.order) {
          sessionStorage.removeItem("nexora-checkout-attempt");
          router.replace(`/orders/${recovered.data.order.id}/confirmation`);
        } else {
          await cartQuery.refetch();
        }
      } catch {
        await cartQuery.refetch();
      }
    }
  }

  if (recoveryQuery.isLoading) {
    return <p className="mx-auto max-w-4xl px-4 py-16 text-slate-600">Đang kiểm tra kết quả đặt hàng trước đó...</p>;
  }
  if (isAuthLoading) {
    return <p className="mx-auto max-w-4xl px-4 py-16 text-slate-600">Đang kiểm tra đăng nhập...</p>;
  }
  if (!isAuthenticated) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p>Vui lòng đăng nhập để tiến hành thanh toán.</p>
        <Link className="mt-4 inline-block font-semibold underline" href="/auth/login">Đăng nhập</Link>
      </section>
    );
  }
  if (cartQuery.isLoading || optionsQuery.isLoading) {
    return <p className="mx-auto max-w-4xl px-4 py-16 text-slate-600">Đang tải thông tin thanh toán...</p>;
  }
  if (cartQuery.isError || optionsQuery.isError) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center" role="alert">
        <p>Không thể tải thông tin thanh toán. {cartQuery.error?.message ?? optionsQuery.error?.message}</p>
        <button
          className="mt-4 rounded-lg bg-slate-900 px-4 py-2 text-white"
          onClick={() => {
            void cartQuery.refetch();
            void optionsQuery.refetch();
          }}
          type="button"
        >
          Thử lại
        </button>
      </section>
    );
  }
  if (!cart?.items.length) {
    return (
      <section className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p>Giỏ hàng đang trống.</p>
        <Link className="mt-4 inline-block font-semibold underline" href="/cart">Quay lại giỏ hàng</Link>
      </section>
    );
  }

  return (
    <section className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="mb-7 text-2xl font-bold text-slate-900">Thanh toán</h1>
      <form onSubmit={submitOrder} className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="space-y-6">
          <section className="rounded-2xl border border-slate-200 p-5">
            <h2 className="mb-4 text-lg font-semibold">Địa chỉ giao hàng</h2>
            <div className="space-y-3">
              {addresses.map((item) => (
                <label key={item.id} className="flex cursor-pointer gap-3 rounded-lg border p-3">
                  <input
                    checked={activeAddress === String(item.id)}
                    name="address"
                    onChange={() => setSelectedAddress(String(item.id))}
                    required
                    type="radio"
                    value={item.id}
                  />
                  <span className="text-sm">
                    <strong>{item.recipient_name} · {item.phone}</strong>
                    <br />
                    {item.address_line}, {item.ward}, {item.district}, {item.province}
                  </span>
                </label>
              ))}
              <label className="flex cursor-pointer gap-3 rounded-lg border p-3">
                <input
                  checked={activeAddress === "new"}
                  name="address"
                  onChange={() => setSelectedAddress("new")}
                  type="radio"
                  value="new"
                />
                <span className="font-medium">Nhập địa chỉ mới</span>
              </label>
            </div>
            {activeAddress === "new" && (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {([
                  ["recipientName", "Người nhận"],
                  ["phone", "Số điện thoại"],
                  ["province", "Tỉnh / thành phố"],
                  ["district", "Quận / huyện"],
                  ["ward", "Phường / xã"],
                  ["addressLine", "Địa chỉ cụ thể"],
                ] as const).map(([field, label]) => (
                  <label className="text-sm" key={field}>
                    {label}
                    <input
                      autoComplete="street-address"
                      className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
                      maxLength={field === "addressLine" ? 255 : field === "phone" ? 20 : 100}
                      onChange={(event) => updateAddress(field, event.target.value)}
                      required
                      value={address[field]}
                    />
                  </label>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 p-5">
            <h2 className="mb-4 text-lg font-semibold">Phương thức giao hàng</h2>
            <div className="space-y-3">
              {shippingMethods.map((method) => (
                <label className="flex cursor-pointer items-center justify-between gap-3 rounded-lg border p-3" key={method.id}>
                  <span className="flex items-center gap-3">
                    <input
                      checked={activeShippingMethod === String(method.id)}
                      name="shipping"
                      onChange={() => setSelectedShippingMethod(String(method.id))}
                      required
                      type="radio"
                      value={method.id}
                    />
                    {method.name}
                  </span>
                  <strong>{currency.format(Number(method.fee))}</strong>
                </label>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 p-5">
            <h2 className="mb-4 text-lg font-semibold">Thanh toán</h2>
            <div className="space-y-3">
              {([
                ["cod", "Thanh toán khi nhận hàng"],
                ["bank_transfer", "Chuyển khoản ngân hàng"],
              ] as const).map(([value, label]) => (
                <label className="flex cursor-pointer gap-3 rounded-lg border p-3" key={value}>
                  <input
                    checked={paymentMethod === value}
                    name="payment"
                    onChange={() => setPaymentMethod(value)}
                    type="radio"
                    value={value}
                  />
                  {label}
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="rounded-2xl border border-slate-200 p-5">
          <h2 className="text-lg font-bold">Đơn hàng</h2>
          <ul className="my-4 space-y-3 border-b border-slate-200 pb-4">
            {cart.items.map((item) => (
              <li className="flex justify-between gap-3 text-sm" key={item.cart_item_id}>
                <span>{item.product_name} × {item.quantity}</span>
                <strong className="shrink-0">{currency.format(item.subtotal)}</strong>
              </li>
            ))}
          </ul>
          <label className="block text-sm">
            Mã giảm giá
            <input
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              maxLength={50}
              onChange={(event) => setCouponCode(event.target.value)}
              value={couponCode}
            />
          </label>
          <label className="mt-4 block text-sm">
            Ghi chú
            <textarea
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2"
              maxLength={500}
              onChange={(event) => setNote(event.target.value)}
              rows={2}
              value={note}
            />
          </label>
          <div className="mt-5 flex justify-between border-t border-slate-200 pt-4 text-sm">
            <span>Tạm tính</span><strong>{currency.format(cart.total_amount)}</strong>
          </div>
          <div className="mt-2 flex justify-between text-sm">
            <span>Giao hàng</span><strong>{currency.format(Number(shippingMethod?.fee ?? 0))}</strong>
          </div>
          <div className="mt-4 flex justify-between border-t border-slate-200 pt-4">
            <span className="font-semibold">Tổng cộng</span><strong className="text-lg">{currency.format(total)}</strong>
          </div>
          <p className="mt-2 text-xs text-slate-500">Ưu đãi được xác nhận sau khi máy chủ kiểm tra đơn hàng.</p>
          {inventoryIssue && (
            <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800" role="alert">
              Có sản phẩm không còn đủ hàng. Hãy quay lại giỏ hàng để cập nhật trước khi đặt.
            </p>
          )}
          {createOrder.isError && (
            <p className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-700" role="alert">
              {createOrder.error.message}
            </p>
          )}
          <button
            className="mt-5 w-full rounded-lg bg-[#101820] px-4 py-3 font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60"
            disabled={createOrder.isPending || !shippingMethods.length || !activeAddress || inventoryIssue}
            type="submit"
          >
            {createOrder.isPending ? "Đang tạo đơn hàng..." : "Đặt hàng"}
          </button>
          <Link className="mt-3 block text-center text-sm text-slate-600 underline" href="/cart">Quay lại giỏ hàng</Link>
        </aside>
      </form>
    </section>
  );
}
