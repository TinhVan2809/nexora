import { Product } from "@/services/type";
import Image from "next/image";
const IMG_BASE_URL = process.env.NEXT_PUBLIC_IMAGE_URL || "http://localhost:5000/uploads/products";

export default function ProductCard({ product }: { product: Product }) {
    return (

        <div className="">
            <p>{product?.name}</p>
            <div className="relative w-30 h-40">
                {product.image_url ? (
                    <Image
                        src={product.image_url.startsWith("http")
                            ? product.image_url
                            : `${IMG_BASE_URL.replace(/\/$/, "")}/${product.image_url.replace(/^\//, "")}`}
                        fill
                        loading="eager"
                        alt={product.name}
                    />
                ) : (
                    <span className="flex h-full items-center justify-center text-sm text-black/50">
                        Không có ảnh
                    </span>
                )}
            </div>
        </div>

    )
}