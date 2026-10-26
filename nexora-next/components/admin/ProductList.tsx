"use client";

import { useGetList, useDeleteProduct } from "@/hooks/useProduct";
import { IMAGE_BASE_URL } from "@/services/api";
import type { Product } from "@/services/type";
import { RiArrowLeftSLine, RiArrowRightSLine, RiImageLine, RiAddLine } from "@remixicon/react";
import Image from "next/image";
import { useState } from "react";
import AddVariant from "@/components/admin/AddVariant";
import EditProduct from "@/components/admin/EditProduct";

const PAGE_SIZE = 10;
const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function formatPrice(price: number | string) {
  return currencyFormatter.format(Number(price));
}

function getImageUrl(imageUrl: string) {
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }
  if (imageUrl.startsWith("/")) {
    return new URL(imageUrl, IMAGE_BASE_URL).toString();
  }
  return `${IMAGE_BASE_URL.replace(/\/+$/, "")}/${imageUrl.replace(/^\/+/, "")}`;
}

function Card({ 
  product, 
  onAddVariant, 
  onEdit,
  onDelete
}: { 
  product: Product; 
  onAddVariant: (product: Product) => void;
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}) {
  const compareAtPrice = Number(product.compare_at_price);
  const price = Number(product.price);
  const hasDiscount = Number.isFinite(compareAtPrice) && compareAtPrice > price;

  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-slate-300 hover:shadow-md">
      <div className="relative aspect-square overflow-hidden bg-slate-50">
        {product.image_url ? (
          <Image
            src={getImageUrl(product.image_url)}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 90vw, (max-width: 1024px) 45vw, (max-width: 1280px) 30vw, 240px"
            className="object-contain p-6 transition duration-300 group-hover:scale-105"
            loading="eager"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-slate-400">
            <RiImageLine size={42} />
          </div>
        )}
        {hasDiscount && (
          <span className="absolute left-3 top-3 rounded-full bg-rose-100 px-2.5 py-1 text-xs font-semibold text-rose-700">
            Giảm giá
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          {product.brand_name}
        </p>
        <h2 className="mt-1 line-clamp-2 min-h-12 text-sm font-semibold leading-6 text-slate-900">
          {product.name}
        </h2>
        <div className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1">
          <span className="text-base font-bold text-slate-900">{formatPrice(product.price)}</span>
          {hasDiscount && (
            <span className="text-xs text-slate-400 line-through">
              {formatPrice(product.compare_at_price!)}
            </span>
          )}
        </div>
      </div>

      <div className="flex gap-2 justify-end py-2 px-4">
        <button
          onClick={() => onAddVariant(product)}
          className="bg-emerald-600 text-white text-sm rounded-[20px] px-3 py-1 hover:bg-emerald-700 inline-flex items-center gap-1"
          title="Thêm biến thể"
        >
          <RiAddLine size={16} />
          Biến thể
        </button>
        <button
          onClick={() => onEdit(product)}
          className="bg-primary-y text-black text-sm rounded-[20px] px-3 py-1 hover:bg-yellow-700"
        >
          Cập nhật
        </button>
        <button 
          onClick={() => onDelete(product)}
          className="bg-red-600 rounded-[20px] text-sm px-3 py-1 text-white hover:bg-red-800"
        >
          Xóa
        </button>
      </div>
    </article>
  );
}

function ProductCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
      <div className="aspect-square animate-pulse bg-slate-100" />
      <div className="space-y-3 p-4">
        <div className="h-3 w-1/3 animate-pulse rounded bg-slate-100" />
        <div className="h-5 w-full animate-pulse rounded bg-slate-100" />
        <div className="h-4 w-1/2 animate-pulse rounded bg-slate-100" />
      </div>
    </div>
  );
}

export default function ProductList() {
  const [page, setPage] = useState(1);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const { data, isPending, isPlaceholderData, isError, error, refetch } = useGetList(
    page,
    PAGE_SIZE,
  );
  const deleteProduct = useDeleteProduct();
  const products = data?.data?.products ?? [];
  const pagination = data?.data?.pagination;
  const totalPages = pagination?.totalPages ?? 0;

  const handleDeleteProduct = () => {
    if (!deletingProduct) return;
    deleteProduct.mutate(Number(deletingProduct.id), {
      onSuccess: () => {
        setDeletingProduct(null);
      }
    });
  };

  return (
    <section className="mx-auto w-full max-w-screen-2xl">
      {/* Delete Confirmation Modal */}
      {deletingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Xác nhận xóa sản phẩm</h3>
            <p className="mt-2 text-sm text-slate-600">
              Bạn có chắc chắn muốn xóa sản phẩm <span className="font-semibold">{deletingProduct.name}</span>?
              <br />
              Sản phẩm và tất cả các biến thể của nó sẽ bị ẩn khỏi cửa hàng.
            </p>
            {deleteProduct.isError && (
              <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {deleteProduct.error.message}
              </p>
            )}
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => setDeletingProduct(null)}
                disabled={deleteProduct.isPending}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteProduct}
                disabled={deleteProduct.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteProduct.isPending ? "Đang xóa..." : "Xác nhận xóa"}
              </button>
            </div>
          </div>
        </div>
      )}

      {editingProduct && (
        <div className="mb-6">
          <EditProduct
            productId={Number(editingProduct.id)}
            onClose={() => setEditingProduct(null)}
          />
        </div>
      )}

      {selectedProduct && !editingProduct && (
        <div className="mb-6">
          <AddVariant
            productId={Number(selectedProduct.id)}
            productName={selectedProduct.name}
            onClose={() => setSelectedProduct(null)}
          />
        </div>
      )}

      {!editingProduct && !selectedProduct && (
        <>
          <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Quản lý cửa hàng</p>
              <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                Sản phẩm
              </h1>
              <p className="mt-2 text-sm text-slate-500">
                Danh sách sản phẩm đang hiển thị trên cửa hàng.
              </p>
            </div>
            {pagination && (
              <p className="text-sm text-slate-500" aria-live="polite">
                {pagination.total} sản phẩm
              </p>
            )}
          </div>

          {isError ? (
            <div
              role="alert"
              className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center"
            >
              <p className="font-semibold text-rose-800">Không thể tải danh sách sản phẩm.</p>
              <p className="mt-1 text-sm text-rose-700">{error.message}</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="mt-4 rounded-lg bg-rose-700 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-800"
              >
                Thử lại
              </button>
            </div>
          ) : isPending ? (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: PAGE_SIZE }, (_, index) => (
                <ProductCardSkeleton key={index} />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <RiImageLine className="mx-auto text-slate-300" size={40} />
              <p className="mt-3 font-semibold text-slate-700">Chưa có sản phẩm</p>
              <p className="mt-1 text-sm text-slate-500">
                Sản phẩm sẽ xuất hiện ở đây sau khi được thêm vào cửa hàng.
              </p>
            </div>
          ) : (
            <>
              <div
                className={`grid grid-cols-1 gap-4 transition-opacity sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 ${
                  isPlaceholderData ? "opacity-60" : "opacity-100"
                }`}
                aria-busy={isPlaceholderData}
              >
                {products.map((product) => (
                  <Card 
                    key={product.id} 
                    product={product} 
                    onAddVariant={setSelectedProduct}
                    onEdit={setEditingProduct}
                    onDelete={setDeletingProduct}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label="Phân trang sản phẩm"
                  className="mt-8 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-5 sm:flex-row"
                >
                  <p className="text-sm text-slate-500">
                    Trang <span className="font-semibold text-slate-800">{page}</span> /{" "}
                    <span className="font-semibold text-slate-800">{totalPages}</span>
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPage((currentPage) => Math.max(1, currentPage - 1))}
                      disabled={page <= 1 || isPlaceholderData}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      <RiArrowLeftSLine size={18} />
                      Trước
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setPage((currentPage) => Math.min(totalPages, currentPage + 1))
                      }
                      disabled={page >= totalPages || isPlaceholderData}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Sau
                      <RiArrowRightSLine size={18} />
                    </button>
                  </div>
                </nav>
              )}
            </>
          )}
        </>
      )}
    </section>
  );
}
