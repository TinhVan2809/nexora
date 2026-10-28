"use client";

import AddVariant from "@/components/admin/AddVariant";
import EditVariant from "@/components/admin/EditVariant";
import { useDeleteVariant, useGetDetail } from "@/hooks/useProduct";
import type { Product, ProductVariant } from "@/services/type";
import {
  RiAddLine,
  RiArrowLeftLine,
  RiDeleteBinLine,
  RiEditLine,
  RiLoader4Line,
} from "@remixicon/react";
import { useState } from "react";

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

interface VariantManagerProps {
  product: Product;
  onClose: () => void;
}

export default function VariantManager({ product, onClose }: VariantManagerProps) {
  const productId = Number(product.id);
  const { data, isPending, isError, error } = useGetDetail(productId);
  const deleteVariant = useDeleteVariant(productId);
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingVariant, setEditingVariant] = useState<ProductVariant | null>(null);
  const [deletingVariant, setDeletingVariant] = useState<ProductVariant | null>(null);
  const variants = data?.data.product.variants ?? [];

  const confirmDelete = () => {
    if (!deletingVariant) return;
    deleteVariant.mutate(Number(deletingVariant.id), {
      onSuccess: () => setDeletingVariant(null),
    });
  };

  if (showAddForm) {
    return (
      <AddVariant
        productId={productId}
        productName={product.name}
        onClose={() => setShowAddForm(false)}
      />
    );
  }

  if (editingVariant) {
    return (
      <EditVariant
        productId={productId}
        productName={product.name}
        variant={editingVariant}
        onClose={() => setEditingVariant(null)}
      />
    );
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <div>
          <button
            type="button"
            onClick={onClose}
            className="mb-3 inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900"
          >
            <RiArrowLeftLine size={18} />
            Quay lại danh sách sản phẩm
          </button>
          <h2 className="text-xl font-bold text-slate-900">Biến thể: {product.name}</h2>
          <p className="mt-1 text-sm text-slate-500">
            Quản lý cấu hình, giá, tồn kho và thông số riêng của từng biến thể.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowAddForm(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
        >
          <RiAddLine size={18} />
          Thêm biến thể
        </button>
      </div>

      {isPending && (
        <div className="flex items-center justify-center gap-2 py-12 text-sm text-slate-500">
          <RiLoader4Line className="animate-spin" size={20} />
          Đang tải biến thể...
        </div>
      )}
      {isError && (
        <p role="alert" className="rounded-lg bg-rose-50 p-4 text-sm text-rose-700">
          Không thể tải danh sách biến thể: {error.message}
        </p>
      )}
      {!isPending && !isError && variants.length === 0 && (
        <p className="rounded-lg border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500">
          Sản phẩm chưa có biến thể đang hoạt động.
        </p>
      )}

      <div className="space-y-4">
        {variants.map((variant) => (
          <article
            key={variant.id}
            className="rounded-xl border border-slate-200 p-4 sm:p-5"
          >
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="min-w-0">
                <h3 className="font-semibold text-slate-900">
                  {variant.sku}
                  {variant.color ? ` · ${variant.color}` : ""}
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {currencyFormatter.format(variant.price)}
                  {variant.compare_at_price !== null && (
                    <span className="ml-2 text-slate-400 line-through">
                      {currencyFormatter.format(variant.compare_at_price)}
                    </span>
                  )}
                  <span className="mx-2">·</span>
                  Tồn kho: {variant.stock_quantity}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {[variant.ram_gb && `${variant.ram_gb} GB RAM`,
                    variant.storage_gb && `${variant.storage_gb} GB`,
                    variant.screen_size_in && `${variant.screen_size_in}"`,
                    variant.cpu,
                    variant.gpu]
                    .filter(Boolean)
                    .join(" · ") || "Chưa có thông tin cấu hình cơ bản"}
                </p>
              </div>
              <div className="flex shrink-0 gap-2">
                <button
                  type="button"
                  onClick={() => setEditingVariant(variant)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RiEditLine size={16} />
                  Sửa
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeletingVariant(variant);
                    deleteVariant.reset();
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-3 py-2 text-sm font-medium text-rose-700 hover:bg-rose-50"
                >
                  <RiDeleteBinLine size={16} />
                  Xóa
                </button>
              </div>
            </div>
            {variant.specifications && Object.keys(variant.specifications).length > 0 && (
              <dl className="mt-4 grid gap-x-5 gap-y-2 border-t border-slate-100 pt-4 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(variant.specifications).map(([key, value]) => (
                  <div key={key} className="min-w-0 text-sm">
                    <dt className="font-medium text-slate-500">{key}</dt>
                    <dd className="wrap-break-word text-slate-800">
                      {typeof value === "string" || typeof value === "number"
                        ? String(value)
                        : JSON.stringify(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            )}
          </article>
        ))}
      </div>

      {deletingVariant && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Xóa biến thể?</h3>
            <p className="mt-2 text-sm text-slate-600">
              Biến thể <span className="font-semibold">{deletingVariant.sku}</span> sẽ bị
              ẩn khỏi cửa hàng. Dữ liệu đơn hàng cũ được giữ nguyên.
            </p>
            {deleteVariant.isError && (
              <p role="alert" className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {deleteVariant.error.message}
              </p>
            )}
            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setDeletingVariant(null)}
                disabled={deleteVariant.isPending}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={confirmDelete}
                disabled={deleteVariant.isPending}
                className="inline-flex items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50"
              >
                {deleteVariant.isPending && <RiLoader4Line className="animate-spin" size={17} />}
                Xác nhận xóa
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
