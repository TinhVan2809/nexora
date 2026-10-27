"use client";

import { useAddCartItem } from "@/hooks/useProduct";
import { IMAGE_BASE_URL } from "@/services/api";
import type {
  ProductColorOption,
  ProductDetailResponse,
  ProductStorageRamOption,
  ProductVariant,
} from "@/services/type";
import {
  RiImageLine,
  RiShieldCheckLine,
  RiShoppingBagLine,
  RiTruckLine,
  RiHeartLine,
  RiCheckboxBlankCircleFill,
  RiCornerUpLeftFill
} from "@remixicon/react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type ProductDetail = ProductDetailResponse["data"]["product"];

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function formatPrice(price: number) {
  return currencyFormatter.format(price);
}

function getImageUrl(imageUrl: string) {
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }
  return new URL(imageUrl, IMAGE_BASE_URL).toString();
}

function getStorageRamKey(
  option: Pick<ProductStorageRamOption, "storage_gb" | "ram_gb">,
) {
  return JSON.stringify([option.storage_gb, option.ram_gb]);
}

function getVariantStorageRamKey(variant: ProductVariant) {
  return getStorageRamKey(variant);
}

function getColorSwatch(color: string | null) {
  const normalizedColor = color
    ?.normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("vi")
    .trim();
  const colors: Record<string, string> = {
    black: "#171717",
    den: "#171717",
    white: "#ffffff",
    trang: "#ffffff",
    silver: "#cbd5e1",
    platinum: "#cbd5e1",
    bac: "#cbd5e1",
    gray: "#94a3b8",
    grey: "#94a3b8",
    xam: "#94a3b8",
    green: "#16a34a",
    "xanh la": "#16a34a",
    blue: "#2563eb",
    "xanh duong": "#2563eb",
    violet: "#9333ea",
    purple: "#9333ea",
    tim: "#9333ea",
    yellow: "#eab308",
    vang: "#eab308",
    pink: "#ec4899",
    hong: "#ec4899",
    red: "#dc2626",
    do: "#dc2626",
  };
  return normalizedColor ? (colors[normalizedColor] ?? "#94a3b8") : "#e2e8f0";
}

function chooseVariant(
  variants: ProductVariant[],
  color: string | null,
  configKey: string,
) {
  const matchingColor = variants.filter((variant) => variant.color === color);
  return (
    matchingColor.find(
      (variant) =>
        getVariantStorageRamKey(variant) === configKey &&
        variant.stock_quantity > 0,
    ) ??
    matchingColor.find(
      (variant) => getVariantStorageRamKey(variant) === configKey,
    ) ??
    matchingColor.find((variant) => variant.stock_quantity > 0) ??
    matchingColor[0] ??
    null
  );
}

function VariantDetails({ variant }: { variant: ProductVariant }) {
  const specifications = [
    variant.color && ["Color", variant.color],
    variant.ram_gb !== null && ["RAM", `${variant.ram_gb} GB`],
    variant.storage_gb !== null && ["Stogare", `${variant.storage_gb} GB`],
    variant.screen_size_in !== null && [
      "Screen size",
      `${variant.screen_size_in} inch`,
    ],
    variant.cpu && ["CPU", variant.cpu],
    variant.gpu && ["GPU", variant.gpu],
  ].filter((item): item is [string, string] => Boolean(item));

  return (
    <dl className="mt-5 grid grid-cols-2 gap-x-4 gap-y-3 rounded-xl bg-slate-50 p-4 sm:grid-cols-3">
      {specifications.map(([label, value]) => (
        <div key={label}>
          <dt className="text-xs text-slate-500">{label}</dt>
          <dd className="mt-0.5 text-sm font-medium text-slate-800">{value}</dd>
        </div>
      ))}
      <div>
        <dt className="text-xs text-slate-500">SKU</dt>
        <dd className="mt-0.5 text-sm font-medium text-slate-800">
          {variant.sku}
        </dd>
      </div>
    </dl>
  );
}

export default function ProductPurchasePanel({
  product,
}: {
  product: ProductDetail;
}) {
  const initialVariant =
    product.variants.find((variant) => variant.stock_quantity > 0) ??
    product.variants[0] ??
    null;
  const [selectedColor, setSelectedColor] = useState<string | null>(
    initialVariant?.color ?? product.variant_options.colors[0]?.color ?? null,
  );
  const [selectedStorageRam, setSelectedStorageRam] = useState(
    initialVariant
      ? getVariantStorageRamKey(initialVariant)
      : product.variant_options.storage_ram[0]
        ? getStorageRamKey(product.variant_options.storage_ram[0])
        : "",
  );
  const addToCart = useAddCartItem();
  const [quantity, setQuantity] = useState(1);

  const decreaseQty = () => setQuantity((q) => Math.max(1, q - 1));
  const increaseQty = () => setQuantity((q) => q + 1);

  const selectedVariant =
    chooseVariant(product.variants, selectedColor, selectedStorageRam) ??
    initialVariant;
  const imageUrl = selectedVariant?.image_url || product.image_url;
  const price = selectedVariant?.price ?? product.price;
  const compareAtPrice =
    selectedVariant?.compare_at_price ?? product.compare_at_price;
  const discountPercentage =
    price !== null && compareAtPrice !== null && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : null;
  const canAddToCart =
    selectedVariant !== null && selectedVariant.stock_quantity > 0;
  const needsLogin =
    addToCart.error?.message.toLocaleLowerCase().includes("Login") ||
    addToCart.error?.message.toLocaleLowerCase().includes("session");

  const selectColor = (option: ProductColorOption) => {
    const nextVariant = chooseVariant(
      product.variants,
      option.color,
      selectedStorageRam,
    );
    setSelectedColor(option.color);
    if (nextVariant) {
      setSelectedStorageRam(getVariantStorageRamKey(nextVariant));
    }
  };

  const selectStorageRam = (option: ProductStorageRamOption) => {
    const configKey = getStorageRamKey(option);
    const matchingVariants = product.variants.filter(
      (variant) => getVariantStorageRamKey(variant) === configKey,
    );
    const nextVariant =
      matchingVariants.find(
        (variant) =>
          variant.color === selectedColor && variant.stock_quantity > 0,
      ) ??
      matchingVariants.find((variant) => variant.color === selectedColor) ??
      matchingVariants.find((variant) => variant.stock_quantity > 0) ??
      matchingVariants[0];

    setSelectedStorageRam(configKey);
    if (nextVariant) {
      setSelectedColor(nextVariant.color);
    }
  };

  return (
    <main className="min-h-screen ">
      <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-10 lg:px-8">
        <nav aria-label="Breadcrumb" className="mb-6 text-sm text-slate-500">
          <Link href="/" className="transition hover:text-slate-900">
            Cửa hàng
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-800">{product.name}</span>
        </nav>

        <section className="grid gap-8 lg:grid-cols-2 lg:gap-12">
          <div className="relative aspect-square overflow-hidden rounded-2xl ">
            {imageUrl ? (
              <Image
                key={imageUrl}
                src={getImageUrl(imageUrl)}
                alt={`${product.name}${selectedVariant?.color ? ` - ${selectedVariant.color}` : ""}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-contain p-6 sm:p-10"
              />
            ) : (
              <div className="flex h-full items-center justify-center text-slate-300">
                <RiImageLine size={64} />
              </div>
            )}
            {discountPercentage !== null && (
              <span className="absolute left-4 top-4 rounded-full bg-black px-3 py-1.5 text-xs font-semibold text-white">
                Get {discountPercentage}% off
              </span>
            )}
          </div>

          <div className="flex flex-col">
            <div className="relative mb-7.5 flex h-9.5 items-center overflow-hidden bg-[#111]">
              <div className="flex animate-marquee-fast whitespace-nowrap text-[9px] font-black uppercase tracking-[0.16em] text-white">
                {/* Duplicate content để tạo vòng lặp liền mạch */}
                <span className="inline-block">
                  LIMITED-TIME OFFER&nbsp; ✦ &nbsp;FREE EXPRESS SHIPPING&nbsp; ✦
                  &nbsp;EXCLUSIVE ONLINE DEALS&nbsp; ✦ &nbsp;
                </span>
                <span className="inline-block">
                  LIMITED-TIME OFFER&nbsp; ✦ &nbsp;FREE EXPRESS SHIPPING&nbsp; ✦
                  &nbsp;EXCLUSIVE ONLINE DEALS&nbsp; ✦ &nbsp;
                </span>
              </div>
            </div>
            <div className="flex justify-between">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#555555]">
                NEXORA / {product.branch}
              </p>
              <p className="text-[#555] text-[10px] py-1 px-1.5 font-semibold border w-fit">
                NEW RELEASE
              </p>
            </div>
            <h1 className="mt-2 sm:text-[34px] tracking-tight text-[#111111] text-xl flex flex-col font-manrope font-medium">
              {product.name}
              <span className="text-sm text-[#626262c9] mt-1">
                Powerful performance. Precision engineering.
              </span>
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm justify-between">

              {product.average_rating > 0 && (
                <span className="font-semibold">
                  ★ ${product.average_rating.toFixed(1)}/5
                </span>
              )}
              <span className="text-[#666] underline underline-offset-2 cursor-pointer">
                ({product.review_count} reviews)
              </span>

              <p className="text-[#666] underline underline-offset-2 cursor-pointer">Write a review</p>
            </div>

            <div className="mt-6 rounded-2xl">
              <div className="flex flex-wrap items-baseline gap-3">
                {price !== null ? (
                  <span className="text-[31px] font-bold text-slate-900 font-manrope">
                    {formatPrice(price)}
                  </span>
                ) : (
                  <span className="text-lg font-semibold text-slate-500">
                    Liên hệ để biết giá
                  </span>
                )}
                {compareAtPrice !== null &&
                  price !== null &&
                  compareAtPrice > price && (
                    <span className="text-sm text-[#888] line-through">
                      {formatPrice(compareAtPrice)}
                    </span>
                  )}
                {compareAtPrice !== null &&
                  price !== null &&
                  compareAtPrice > price && (
                    <span className="text-[10px] py-1.25 px-1.75 font-bold bg-[#eee] font-manrope">
                      SAVE {formatPrice(compareAtPrice - price)}
                    </span>
                  )}
              </div>
              {selectedVariant && (
                <p className="mt-2 text-xs text-[#666]">
                  {selectedVariant.stock_quantity > 0 &&
                    `${selectedVariant.stock_quantity} products remaining - From $99.92/month with 0% APR `}
                  <span className="underline cursor-pointer">Learn more</span>
                </p>
              )}

              <span className="font-medium text-[#666] flex mt-5">
                {product.stock_quantity > 0
                  ? <span className="flex items-center gap-1 font-bold text-sm"><RiCheckboxBlankCircleFill size={10} color="green" /> In stock - <span className="font-medium text-[#888]">Inventory {product.stock_quantity}</span></span>
                  : "Tạm hết hàng"}
              </span>

              {product.variant_options.colors.length > 0 && (
                <fieldset className="mt-6 border-t border-[#e5e5e2] pt-4">
                  <span className="text-[#111111] text-xs font-semibold">Color</span>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {product.variant_options.colors.map((option) => {
                      const isSelected = selectedColor === option.color;
                      return (
                        <button
                          key={option.color ?? "__default"}
                          type="button"
                          disabled={!option.in_stock}
                          aria-pressed={isSelected}
                          onClick={() => selectColor(option)}
                          className={`inline-flex items-center gap-2 rounded-full border p-1 text-sm transition ${isSelected
                            ? "border-[#101820] bg-slate-50 ring-1 ring-[#101820]"
                            : "border-slate-200 hover:border-slate-400"
                            } disabled:cursor-not-allowed disabled:opacity-40`}
                        >
                          <span
                            aria-hidden="true"
                            className="size-6 rounded-full border border-black/15"
                            style={{
                              backgroundColor: getColorSwatch(option.color),
                            }}
                          />
                        </button>

                      );
                    })}
                  </div>
                </fieldset>
              )}

              {product.variant_options.storage_ram.length > 0 && (
                <fieldset className="mt-7">
                  <p className="text-[#111111] text-xs font-semibold">Stogare + Memory</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {product.variant_options.storage_ram.map((option) => {
                      const optionKey = getStorageRamKey(option);
                      const isSelected = selectedStorageRam === optionKey;
                      const matchesSelectedColor = product.variants.some(
                        (variant) =>
                          variant.color === selectedColor &&
                          getVariantStorageRamKey(variant) === optionKey &&
                          variant.stock_quantity > 0,
                      );

                      return (
                        <button
                          key={optionKey}
                          type="button"
                          disabled={!option.in_stock}
                          aria-pressed={isSelected}
                          onClick={() => selectStorageRam(option)}
                          className={` border px-3 py-2.5 transition font-semibold ${isSelected
                            ? "bg-[#171717] text-white"
                            : "border-slate-200 hover:border-slate-400"
                            } disabled:cursor-not-allowed disabled:opacity-40 `}
                        >
                          <div className="flex gap-1 items-center justify-center">
                            <span className="text-xs">
                              {option.storage_gb !== null
                                ? `${option.storage_gb} GB`
                                : "Default"}
                            </span>
                            <span>+</span>
                            <span className="text-xs">
                              {option.ram_gb !== null
                                ? `${option.ram_gb} GB`
                                : "—"}
                            </span>
                          </div>
                          {!matchesSelectedColor && option.in_stock && (
                            <span className="text-[11px] text-slate-400">
                              Chuyển màu khả dụng
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </fieldset>
              )}

              <div className="flex mt-6.25 mb-2.25">
                <p className="text-[#5f5f5f] text-sm flex flex-col gap-3">{product.description} <span className="underline underline-offset-2 text-black text-xs font-bold cursor-pointer">View all description</span></p>
              </div>

              <div className="flex flex-col gap-3 mt-8">
                {/* Row: quantity + add to cart + like */}
                <div className="flex items-stretch gap-2">
                  {/* Quantity stepper */}
                  <div className="flex items-center border border-gray-300 rounded-sm overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={decreaseQty}
                      disabled={quantity <= 1}
                      className="w-10 h-full flex items-center justify-center text-lg font-light text-gray-700 hover:bg-gray-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label="Giảm số lượng"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-medium select-none py-3.5">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={increaseQty}
                      className="w-10 h-full flex items-center justify-center text-lg font-light text-gray-700 hover:bg-gray-100 transition"
                      aria-label="Tăng số lượng"
                    >
                      +
                    </button>
                  </div>

                  {/* Add to cart */}
                  <button
                    type="button"
                    disabled={!canAddToCart || addToCart.isPending}
                    onClick={() => {
                      if (selectedVariant) {
                        addToCart.mutate({ variantId: Number(selectedVariant.id), quantity });
                      }
                    }}
                    className="flex-1 inline-flex items-center justify-center gap-2 bg-[#101820] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300"
                  >
                    <RiShoppingBagLine size={19} />
                    {addToCart.isPending
                      ? "Đang thêm vào giỏ..."
                      : canAddToCart
                        ? "Thêm vào giỏ hàng"
                        : "Phiên bản đã hết hàng"}
                  </button>

                  {/* Like button */}
                  <button
                    type="button"
                    className="flex items-center justify-center border border-gray-300 px-3.5 py-3.5 text-gray-600 rounded-sm shrink-0"
                    aria-label="Yêu thích"
                  >
                    <RiHeartLine size={20} />
                  </button>
                </div>

                {/* Buy Now */}
                <button
                  type="button"
                  disabled={!canAddToCart}
                  className="w-full border border-[#101820] py-3.5 text-sm font-semibold text-[#101820] hover:bg-gray-100 transition disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  Mua ngay
                </button>
              </div>

              {addToCart.isSuccess && (
                <p role="status" className="mt-3 text-sm text-emerald-700">
                  Đã thêm sản phẩm vào giỏ hàng.
                </p>
              )}
              {addToCart.isError && (
                <p role="alert" className="mt-3 text-sm text-rose-700">
                  {addToCart.error.message}
                  {needsLogin && (
                    <>
                      {" "}
                      <Link
                        href="/auth/login"
                        className="font-semibold underline underline-offset-2"
                      >
                        Đăng nhập
                      </Link>
                    </>
                  )}
                </p>
              )}

              <div className="mt-5 grid gap-3 border-t border-[#e5e5e2] pt-4 text-sm text-slate-600 sm:grid-cols-3">
                <div className="flex items-center gap-2 px-3">
                  <RiTruckLine className="shrink-0 text-slate-800" size={19} />
                  <p className="flex flex-col ">
                    <span className="text-sm text-[#111111] font-semibold">Free shiping</span>
                    <span className="text-xs text-[#777777]">On orders over $499</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 border-l border-r border-[#e5e5e2] px-3">
                  <RiCornerUpLeftFill
                    className="shrink-0 text-slate-800"
                    size={19}
                  />
                  <p className="flex flex-col ">
                    <span className="text-sm text-[#111111] font-semibold">30-day returns</span>
                    <span className="text-xs text-[#777777]">Simple and stress-free</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 px-3">
                  <RiShieldCheckLine
                    className="shrink-0 text-slate-800"
                    size={19}
                  />
                  <p className="flex flex-col ">
                    <span className="text-sm text-[#111111] font-semibold">2-year warranty</span>
                    <span className="text-xs text-[#777777]">Official coverage</span>
                  </p>
                </div>
              </div>
            </div>

            {selectedVariant && <VariantDetails variant={selectedVariant} />}
          </div>
        </section>

        {product.specifications &&
          Object.keys(product.specifications).length > 0 && (
            <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-5 sm:p-7">
              <h2 className="text-xl font-bold text-slate-900">
                Thông số kỹ thuật
              </h2>
              <dl className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                {Object.entries(product.specifications).map(([key, value]) => (
                  <div key={key} className="border-b border-slate-100 pb-3">
                    <dt className="text-xs font-medium uppercase tracking-wide text-slate-500">
                      {key.replaceAll("_", " ")}
                    </dt>
                    <dd className="mt-1 text-sm font-medium text-slate-800">
                      {Array.isArray(value) ? value.join(", ") : String(value)}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
      </div>
    </main>
  );
}
