import type { Product } from "@/services/type";
import { productService } from "@/services/api";
import ProductCard from "./ProductCard";
import { connection } from "next/server";

export default async function BestSellers() {
  await connection();

  let products: Product[] = [];
  let loadFailed = false;

  try {
    const response = await productService.getBestSellers();
    products = response.data.products;
  } catch (error) {
    loadFailed = true;
    console.error("Failed to load best-selling products:", error);
  }

  return (
    <section
      aria-labelledby="best-sellers-heading"
      className="mx-auto w-full max-w-screen-2xl px-3 py-8 sm:px-6 sm:py-12 lg:px-10"
    >
      <header className="mb-6 text-center sm:mb-8">
        <p className="text-xl sm:text-2xl uppercase font-bold">Best sellers</p>
        <p className="text-sm">Shop our high quality. Enjoy fast-free shipping, easy returns and a lifetime warranty</p>
      </header>

      {loadFailed ? (
        <p className="py-8 text-center text-sm text-neutral-500" role="status">
          Không thể tải sản phẩm bán chạy lúc này. Vui lòng thử lại sau.
        </p>
      ) : products.length ? (
        <div className="grid grid-cols-2 justify-items-center gap-x-3 gap-y-7 sm:grid-cols-3 sm:gap-x-5 sm:gap-y-9 md:grid-cols-4 lg:grid-cols-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="py-8 text-center text-sm text-neutral-500">
          Chưa có đơn hàng hoàn tất để xếp hạng sản phẩm bán chạy.
        </p>
      )}
    </section>
  );
}