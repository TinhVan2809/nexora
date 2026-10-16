import { productService } from "@/services/api";
import type { Product } from "@/services/type";
import Image from "next/image";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:5000";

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
                <div className="" key={p?.id}>
                    <p>{p?.name}</p>
                    <div className="relative w-30 h-40">
                        {p.image_url ? (
                            <Image
                                src={p.image_url.startsWith("http")
                                    ? p.image_url
                                    : `${API_BASE_URL.replace(/\/$/, "")}/${p.image_url.replace(/^\//, "")}`}
                                fill
                                alt={p.name}
                            />
                        ) : (
                            <span className="flex h-full items-center justify-center text-sm text-black/50">
                                Không có ảnh
                            </span>
                        )}
                    </div>
                </div>
            ))}
        </div>
    )
}