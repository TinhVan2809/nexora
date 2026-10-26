import type { Product } from "@/services/type";
import { productService } from "@/services/api";
import ProductCard from "./ProductCard";

export default async function NewArrivals() {
  let products: Product[] = [];

  try {
    const response = await productService.getNewProducts();
    products = response?.data?.products ?? [];
  } catch (_err) {
    console.error("Failed to load new arrivals:", _err);
  }

  return (
    <>
      <section className="flex flex-col">
        <div className="flex mt-10 my-10 justify-center ">
          <p className="flex flex-col text-center">
            <span className="text-2xl">Affordable Engagement Phones and Laptop, Ipad</span>
            <span className="text-sm">
              Shop our high quality. Enjoy fast-free shipping, easy returns and
              a lifetime warranty
            </span>
          </p>
        </div>
        <div className="w-full px-10 flex justify-center">
          <div className="grid gap-4 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 w-full">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
