import ProductCard from "@/components/ProductCard";
import { productService } from "@/services/api";
import type { Product } from "@/services/type";

export default async function HomePage() {

    let products: Product[] = [];

    try {
        const response = await productService.getNewProducts().catch(() => null);
        products = response?.data?.products ?? [];
    } catch (_err) {
        console.error(_err);
    }

    return (
        <div className="">
            {products.map((p: Product) => (
                <ProductCard key={p.id} product={p}/>
            ))}
        </div>
    )
}