"use client";

import ProductCard from "@/components/main/ProductCard";
import { productService } from "@/services/api";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { useState } from "react";

const PAGE_SIZE = 30;

export default function PhonePage() {
  const [page, setPage] = useState(1);
  const phonesQuery = useQuery({
    queryKey: ["products", "phone", page],
    queryFn: ({ signal }) => productService.getPhoneProducts(page, signal),
    placeholderData: keepPreviousData,
    staleTime: 60_000,
  });

  const result = phonesQuery.data?.data;
  const products = result?.products ?? [];
  const pagination = result?.pagination;

  return (
    <main className="mx-auto min-h-screen w-full max-w-screen-2xl px-3 py-8 sm:px-6 sm:py-12 lg:px-10">
      <header className="mb-7 sm:mb-10">
        <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500 sm:text-sm">
          Nexora · Điện thoại
        </p>
        <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Điện thoại
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Khám phá các mẫu điện thoại mới nhất.
        </p>
      </header>

      {phonesQuery.isError && (
        <div
          className="mb-6 flex flex-col gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800 sm:flex-row sm:items-center sm:justify-between"
          role="alert"
        >
          <span>Không thể tải danh sách điện thoại. Vui lòng thử lại.</span>
          <button
            type="button"
            onClick={() => void phonesQuery.refetch()}
            className="self-start font-semibold underline underline-offset-2 sm:self-auto"
          >
            Thử lại
          </button>
        </div>
      )}

      {pagination && (
        <p className="mb-4 text-sm text-slate-500" aria-live="polite">
          {pagination.total} sản phẩm
          {phonesQuery.isFetching && !phonesQuery.isError ? " · Đang tải..." : ""}
        </p>
      )}

      {phonesQuery.isPending ? (
        <div
          className="grid grid-cols-2 justify-items-center gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6"
          aria-busy="true"
          aria-label="Đang tải điện thoại"
        >
          {Array.from({ length: 12 }, (_, index) => (
            <div key={index} className="w-full max-w-[11.25rem] animate-pulse">
              <div className="aspect-square rounded-lg bg-slate-100" />
              <div className="mx-auto mt-4 h-3 w-1/3 rounded bg-slate-100" />
              <div className="mt-3 h-4 rounded bg-slate-100" />
              <div className="mx-auto mt-3 h-4 w-1/2 rounded bg-slate-100" />
            </div>
          ))}
        </div>
      ) : products.length > 0 ? (
        <div className="grid grid-cols-2 justify-items-center gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        !phonesQuery.isError && (
          <p className="py-16 text-center text-sm text-slate-500">
            Hiện chưa có sản phẩm điện thoại.
          </p>
        )
      )}

      {pagination && pagination.totalPages > 1 && (
        <nav
          className="mt-10 flex flex-wrap items-center justify-center gap-3 sm:mt-12"
          aria-label="Phân trang danh sách điện thoại"
        >
          <button
            type="button"
            disabled={page <= 1 || phonesQuery.isFetching}
            onClick={() => setPage((current) => Math.max(1, current - 1))}
            className="min-h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Trước
          </button>
          <span className="text-sm text-slate-600" aria-live="polite">
            Trang {pagination.page} / {Math.max(pagination.totalPages, 1)}
          </span>
          <button
            type="button"
            disabled={page >= pagination.totalPages || phonesQuery.isFetching}
            onClick={() => setPage((current) => current + 1)}
            className="min-h-10 rounded-md border border-slate-300 px-4 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Sau
          </button>
        </nav>
      )}

      <span className="sr-only">Mỗi trang hiển thị tối đa {PAGE_SIZE} sản phẩm.</span>
    </main>
  );
}
