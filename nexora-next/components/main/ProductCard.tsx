'use client';

import { Product } from "@/services/type";
import Image from "next/image";
import { resolveImageUrl } from "@/services/api";
import { useRouter } from "next/navigation";

export default function ProductCard({ product }: { product: Product }) {
    const router = useRouter();
    
    return (
        <div 
            className="h-full w-full max-w-[11.25rem] cursor-pointer transition hover:opacity-90"
            onClick={() => router.push(`/${product.id}`)}
        >
            <div className="relative w-full aspect-square rounded-lg overflow-hidden mb-3">
                {product.image_url ? (
                    <Image
                        src={resolveImageUrl(product.image_url)}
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
                <p className="sm:text-[10px] text-[8px] uppercase opacity-50 tracking-wide mb-3 text-center">
                    {product?.brand_name}
                </p>
                <p className="sm:text-sm text-xs text-center font-medium text-slate-900 line-clamp-2 mb-2">
                    {product?.name}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
                    <p className="text-xs font-bold text-slate-900 sm:text-sm">
                        {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                            maximumFractionDigits: 0,
                        }).format(Number(product?.price))}
                    </p>
                    {product?.compare_at_price && Number(product.compare_at_price) > Number(product.price) && (
                        <p className="text-[10px] line-through text-slate-400 sm:text-xs">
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