'use client';

import { Product } from "@/services/type";
import Image from "next/image";
import { IMAGE_BASE_URL } from "@/services/api";
import { useRouter } from "next/navigation";

export default function ProductCard({ product }: { product: Product }) {
    const router = useRouter();
    
    return (
        <div 
            className="cursor-pointer transition hover:opacity-90 h-78 w-45" 
            onClick={() => router.push(`/${product.id}`)}
        >
            <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-3">
                {product.image_url ? (
                    <Image
                        src={product.image_url.startsWith("http")
                            ? product.image_url
                            : `${IMAGE_BASE_URL.replace(/\/$/, "")}/${product.image_url.replace(/^\//, "")}`}
                        fill
                        sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                        loading="eager"
                        alt={product.name}
                        className="object-contain p-4 transition hover:scale-105"
                    />
                ) : (
                    <span className="flex h-full items-center justify-center text-sm text-slate-400">
                        Không có ảnh
                    </span>
                )}
            </div>
            <div className="flex flex-col gap-1">
                <p className="text-[10px] uppercase opacity-50 tracking-wide mb-3 text-center">
                    {product?.brand_name}
                </p>
                <p className="text-sm text-center font-medium text-slate-900 line-clamp-2 mb-2">
                    {product?.name}
                </p>
                <div className="flex items-center gap-2 justify-center">
                    <p className="text-sm font-bold text-slate-900">
                        {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                            maximumFractionDigits: 0,
                        }).format(Number(product?.price))}
                    </p>
                    {product?.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                        <p className="text-xs line-through text-slate-400">
                            {new Intl.NumberFormat("vi-VN", {
                                style: "currency",
                                currency: "VND",
                                maximumFractionDigits: 0,
                            }).format(Number(product?.compare_at_price))}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}