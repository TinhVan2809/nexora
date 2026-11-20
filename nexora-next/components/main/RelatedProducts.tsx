import { productService } from "@/services/api";
import type { Product } from "@/services/type";
import ProductCard from "./ProductCard";

export default async function RelatedProducts({
  productId,
}: {
  productId: number;
}) {
  let products: Product[];

  try {
    const response = await productService.getRelatedProducts(productId);
    products = response.data.products;
  } catch (error) {
    console.error("Failed to load related products:", error);
    return (
      <section
        aria-labelledby="related-products-heading"
        className="mx-auto w-full max-w-screen-2xl px-4 py-10 sm:px-6 lg:px-10"
      >
        <h2
          id="related-products-heading"
          className="text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Sản phẩm liên quan
        </h2>
        <p role="status" className="mt-4 text-sm text-slate-500">
          Chưa thể tải danh sách sản phẩm liên quan. Vui lòng thử lại sau.
        </p>
      </section>
    );
  }

  if (products.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="related-products-heading"
      className="mx-auto w-full max-w-screen-2xl px-4 py-10 sm:px-6 lg:px-10"
    >
      <div className="mb-6">
        <p className="text-sm font-medium text-slate-500">Có thể bạn cũng thích</p>
        <h2
          id="related-products-heading"
          className="mt-1 text-xl font-bold text-slate-900 sm:text-2xl"
        >
          Sản phẩm liên quan
        </h2>
      </div>
      <div className="grid grid-cols-2 justify-items-center gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-8 md:grid-cols-4 lg:grid-cols-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    </section>
  );
}
