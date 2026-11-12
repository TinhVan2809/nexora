"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useGetCartItems, useRemoveCartItem } from "@/hooks/useProduct";
import { IMAGE_BASE_URL } from "@/services/api";
import {
  RiDeleteBinLine,
  RiImageLine,
  RiLoader4Line,
  RiShoppingBagLine,
} from "@remixicon/react";
import Image from "next/image";
import Link from "next/link";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function getImageUrl(imageUrl: string) {
  if (/^https?:\/\//i.test(imageUrl)) return imageUrl;
  return new URL(imageUrl, IMAGE_BASE_URL).toString();
}

export default function CartPage() {
  const { user, isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { data, isLoading, isFetching, isError, error, refetch } = useGetCartItems(
    user?.id ?? null,
    isAuthenticated,
  );
  const removeCartItem = useRemoveCartItem();
  const cart = data?.data;

  if (isAuthLoading) {
    return (
      <div className="mx-auto flex min-h-80 max-w-6xl items-center justify-center gap-2 px-4 text-slate-500">
        <RiLoader4Line className="animate-spin" size={22} />
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <section className="mx-auto flex min-h-[50vh] max-w-3xl flex-col items-center justify-center px-4 text-center">
        <RiShoppingBagLine size={48} className="text-slate-300" />
        <p className="mt-2 text-sm text-slate-600">
          Please log in to view the items in your cart.
        </p>
        <Link
          href="/auth/login"
          className="mt-6 rounded-lg bg-[#101820] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Login now
        </Link>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="mx-auto flex min-h-80 max-w-6xl items-center justify-center gap-2 px-4 text-slate-500">
        <RiLoader4Line className="animate-spin" size={22} />
        Đang tải giỏ hàng...
      </div>
    );
  }

  return (
    <section className="mx-auto min-h-[55vh] w-full max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <div className="mb-7">
        <p className="text-sm font-medium text-slate-500">Nexora</p>
        <h1 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
          Giỏ hàng
        </h1>
      </div>

      {isError && (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-xl bg-rose-50 p-4 text-sm text-rose-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>Không thể tải giỏ hàng: {error.message}</span>
          <button
            type="button"
            onClick={() => void refetch()}
            disabled={isFetching}
            className="shrink-0 rounded-lg border border-rose-200 px-4 py-2 font-semibold hover:bg-rose-100 disabled:opacity-50"
          >
            {isFetching ? "Đang thử lại..." : "Thử tải lại"}
          </button>
        </div>
      )}

      {!isError && cart?.items.length === 0 && (
        <div className="flex flex-col items-center rounded-2xl border border-dashed border-slate-300 px-5 py-16 text-center">
          <RiShoppingBagLine size={44} className="text-slate-300" />
          <h2 className="mt-4 text-lg font-semibold text-slate-900">
            Giỏ hàng đang trống
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Hãy khám phá sản phẩm và thêm sản phẩm bạn yêu thích.
          </p>
          <Link
            href="/"
            className="mt-6 rounded-lg bg-[#101820] px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700"
          >
            Tiếp tục mua sắm
          </Link>
        </div>
      )}

      {!isError && cart && cart.items.length > 0 && (
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-4">
            {removeCartItem.isError && (
              <p role="alert" className="rounded-xl bg-rose-50 p-4 text-sm text-rose-700">
                Không thể xóa sản phẩm: {removeCartItem.error.message}
              </p>
            )}
            {cart.items.map((item) => {
              const isRemoving =
                removeCartItem.isPending &&
                String(removeCartItem.variables) === String(item.variant_id);
              const details = [
                item.color,
                item.ram_gb !== null ? `${item.ram_gb} GB RAM` : null,
                item.storage_gb !== null ? `${item.storage_gb} GB` : null,
                item.screen_size_in !== null ? `${item.screen_size_in} inch` : null,
              ].filter(Boolean);

              return (
                <article
                  key={item.cart_item_id}
                  className="flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 sm:gap-5 sm:p-5"
                >
                  <Link
                    href={`/${item.product_id}`}
                    className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-slate-50 sm:h-32 sm:w-32"
                    aria-label={`Xem ${item.product_name}`}
                  >
                    {item.image_url ? (
                      <Image
                        src={getImageUrl(item.image_url)}
                        alt={item.product_name}
                        fill
                        sizes="128px"
                        className="object-contain p-2"
                      />
                    ) : (
                      <RiImageLine size={34} className="text-slate-300" />
                    )}
                  </Link>

                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:flex-row sm:items-start">
                    <div className="min-w-0">
                      {item.brand_name && (
                        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                          {item.brand_name}
                        </p>
                      )}
                      <Link
                        href={`/${item.product_id}`}
                        className="mt-1 block line-clamp-2 font-semibold text-slate-900 hover:underline"
                      >
                        {item.product_name}
                      </Link>
                      <p className="mt-1 text-xs text-slate-500">SKU: {item.sku}</p>
                      {details.length > 0 && (
                        <p className="mt-1 text-xs text-slate-600">
                          {details.join(" · ")}
                        </p>
                      )}
                      <p
                        className={`mt-2 text-xs font-medium ${!item.is_available || item.stock_quantity < item.quantity
                          ? "text-rose-600"
                          : "text-emerald-700"
                          }`}
                      >
                        {!item.is_available
                          ? "Sản phẩm hiện không còn kinh doanh"
                          : item.stock_quantity < item.quantity
                            ? `Chỉ còn ${item.stock_quantity} sản phẩm`
                            : "Còn hàng"}
                      </p>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <p className="font-bold text-slate-900">
                        {currencyFormatter.format(item.price)}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        Số lượng: {item.quantity}
                      </p>
                      <p className="mt-2 text-sm font-semibold text-slate-700">
                        Thành tiền: {currencyFormatter.format(item.subtotal)}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          removeCartItem.mutate(Number(item.variant_id));
                        }}
                        disabled={isRemoving}
                        aria-label={`Xóa ${item.product_name} khỏi giỏ hàng`}
                        className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-rose-600 hover:text-rose-800 disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {isRemoving ? (
                          <RiLoader4Line className="animate-spin" size={16} />
                        ) : (
                          <RiDeleteBinLine size={16} />
                        )}
                        {isRemoving ? "Đang xóa..." : "Xóa khỏi giỏ hàng"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          <aside className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-lg font-bold text-slate-900">Tóm tắt đơn hàng</h2>
            <div className="mt-5 flex justify-between gap-4 text-sm text-slate-600">
              <span>Số lượng sản phẩm</span>
              <span className="font-semibold text-slate-900">{cart.total_quantity}</span>
            </div>
            <div className="mt-4 flex justify-between gap-4 border-t border-slate-200 pt-4">
              <span className="font-semibold text-slate-900">Tạm tính</span>
              <span className="text-lg font-bold text-slate-900">
                {currencyFormatter.format(cart.total_amount)}
              </span>
            </div>
            <p className="mt-3 text-xs leading-5 text-slate-500">
              Phí giao hàng và ưu đãi sẽ được áp dụng khi thanh toán.
            </p>
            <Link
              href="/checkout"
              className="mt-5 block rounded-lg bg-[#101820] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-slate-700"
            >
              Tiến hành thanh toán
            </Link>
          </aside>
        </div>
      )}
    </section>
  );
}
