import DetailShell from "@/components/main/DetailShell";
import ProductPurchasePanel from "@/components/main/ProductPurchasePanel";
import RelatedProducts from "@/components/main/RelatedProducts";
import { productService } from "@/services/api";
import type { ProductDetailResponse } from "@/services/type";
import { connection } from "next/server";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";

async function ProductDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await connection();
  const { id } = await params;
  const productId = Number(id);
  if (!Number.isSafeInteger(productId) || productId < 1) {
    notFound();
  }

  let product: ProductDetailResponse["data"]["product"];
  try {
    const response = await productService.getDetail(productId);
    product = response.data.product;
  } catch (error) {
    console.error("Failed to load product detail:", error);
    return (
      <main className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <h1 className="text-xl font-bold text-slate-900">
          Không thể tải thông tin sản phẩm
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Vui lòng thử lại sau hoặc quay về cửa hàng.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex rounded-lg bg-[#101820] px-5 py-2.5 text-sm font-semibold text-white hover:bg-slate-700"
        >
          Về cửa hàng
        </Link>
      </main>
    );
  }

  if (!product) {
    notFound();
  }

  return (
    <>
      <ProductPurchasePanel product={product} />
      <DetailShell product={product}/>
      <RelatedProducts productId={productId} />
    </>
  );
}

export default function Detail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <main
          className="mx-auto min-h-96 max-w-6xl animate-pulse px-4 py-12 sm:px-6"
          aria-busy="true"
          aria-label="Đang tải thông tin sản phẩm"
        />
      }
    >
      <ProductDetail params={params} />
    </Suspense>
  );
}
