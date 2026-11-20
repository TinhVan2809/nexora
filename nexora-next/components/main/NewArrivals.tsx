import type { Product } from "@/services/type";
import { productService } from "@/services/api";
import ProductCard from "./ProductCard";

export default async function NewArrivals() {
  let products: Product[] = [];
  let loadFailed = false;

  try {
    const response = await productService.getNewProducts();
    products = response?.data?.products ?? [];
  } catch (error) {
    loadFailed = true;
    console.error("Failed to load new arrivals:", error);
  }

  return (
    <>
      <section className="flex flex-col">
        <div className="flex mt-10 my-10 justify-center ">
          <p className="flex flex-col text-center">
            <span className="sm:text-2xl text-xl">Affordable Engagement Phones and Laptop, Ipad</span>
            <span className="sm:text-sm text-xs">
              Shop our high quality. Enjoy fast-free shipping, easy returns and
              a lifetime warranty
            </span>
          </p>
        </div>
        <div className="w-full sm:px-10 flex justify-center">
          <div className="grid sm:gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 w-full">
            {loadFailed ? (
              <p className="col-span-full py-8 text-center text-sm text-neutral-500" role="status">
                Không thể tải sản phẩm lúc này. Vui lòng thử lại sau.
              </p>
            ) : products.length ? (
              products.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <p className="col-span-full py-8 text-center text-sm text-neutral-500">
                Hiện chưa có sản phẩm mới.
              </p>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
