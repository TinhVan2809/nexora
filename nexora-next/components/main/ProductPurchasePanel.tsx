"use client";

import { useAddCartItem, useUploadProductImage } from "@/hooks/useProduct";
import { resolveImageUrl } from "@/services/api";
import type {
  ProductColorOption,
  ProductDetailResponse,
  ProductImage,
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
import { useAuth } from "@/contexts/AuthContext";

type ProductDetail = ProductDetailResponse["data"]["product"];

const currencyFormatter = new Intl.NumberFormat("vi-VN", {
  style: "currency",
  currency: "VND",
  maximumFractionDigits: 0,
});

function formatPrice(price: number) {
  return currencyFormatter.format(price);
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
    <dl className="mt-5 grid grid-cols-1 gap-x-4 gap-y-3 rounded-xl bg-slate-50 p-4 min-[420px]:grid-cols-2 sm:grid-cols-3">
      {specifications.map(([label, value]) => (
        <div className="min-w-0" key={label}>
          <dt className="text-xs text-slate-500">{label}</dt>
          <dd className="mt-0.5 wrap-break-word text-sm font-medium text-slate-800">{value}</dd>
        </div>
      ))}
      <div className="min-w-0">
        <dt className="text-xs text-slate-500">SKU</dt>
        <dd className="mt-0.5 wrap-break-word text-sm font-medium text-slate-800">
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
  const uploadProductImage = useUploadProductImage(Number(product.id));
  const { user } = useAuth();
  const [quantity, setQuantity] = useState(1);
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null);
  const [uploadedImages, setUploadedImages] = useState<ProductImage[]>([]);

  const selectedVariant =
    chooseVariant(product.variants, selectedColor, selectedStorageRam) ??
    initialVariant;
  const galleryImages: ProductImage[] = [
    ...(product.images ?? []),
    ...uploadedImages,
  ].filter(
    (image) =>
      image.variant_id === null ||
      Number(image.variant_id) === Number(selectedVariant?.id),
  );
  const variantImages = galleryImages.filter(
    (image) => image.variant_id !== null,
  );
  const productImages = galleryImages.filter(
    (image) => image.variant_id === null,
  );
  const visibleImages = [...variantImages, ...productImages];
  const imageUrl =
    (selectedImageUrl &&
    visibleImages.some((image) => image.image_url === selectedImageUrl)
      ? selectedImageUrl
      : null) ??
    visibleImages[0]?.image_url ??
    selectedVariant?.image_url ??
    product.image_url;
  const decreaseQty = () => setQuantity((q) => Math.max(1, q - 1));
  const increaseQty = () =>
    setQuantity((q) =>
      Math.min(selectedVariant?.stock_quantity ?? 1, q + 1),
    );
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
    setSelectedImageUrl(null);
    setQuantity(1);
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
    setSelectedImageUrl(null);
    setQuantity(1);
  };

  return (
    <main className="min-h-screen">
      <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 sm:py-8 lg:px-8 lg:py-10">
        <nav aria-label="Breadcrumb" className="mb-4 truncate text-sm text-slate-500 sm:mb-6">
          <Link href="/" className="transition hover:text-slate-900">
            Nexora
          </Link>
          <span className="mx-2">/</span>
          <span className="text-slate-800">{product.name}</span>
        </nav>

        <section className="grid min-w-0 gap-5 sm:gap-8 lg:grid-cols-2 lg:items-start lg:gap-12">
          <div className="min-w-0 lg:sticky lg:top-24">
            <div className="relative aspect-square w-full overflow-hidden rounded-xl sm:rounded-2xl">
              {imageUrl ? (
                <Image
                  key={imageUrl}
                  src={resolveImageUrl(imageUrl)}
                  alt={`${product.name}${selectedVariant?.color ? ` - ${selectedVariant.color}` : ""}`}
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  className="object-contain p-3 sm:p-8 lg:p-10"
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
          {(visibleImages.length > 1 || user?.role === "admin") && (
            <div className="mt-3 min-w-0">
              {visibleImages.length > 0 && (
                <div
                  className="flex gap-2 overflow-x-auto pb-2"
                  aria-label="Ảnh sản phẩm"
                >
                  {visibleImages.map((image) => (
                    <button
                      key={image.id}
                      type="button"
                      onClick={() => setSelectedImageUrl(image.image_url)}
                      aria-label={image.alt_text || `Xem ảnh sản phẩm ${image.sort_order + 1}`}
                      aria-pressed={imageUrl === image.image_url}
                      className={`relative h-16 w-16 shrink-0 overflow-hidden rounded-lg border bg-white sm:h-20 sm:w-20 ${
                        imageUrl === image.image_url
                          ? "border-slate-900 ring-1 ring-slate-900"
                          : "border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      <Image
                        src={resolveImageUrl(image.image_url)}
                        alt={image.alt_text || product.name}
                        fill
                        sizes="80px"
                        className="object-contain p-1"
                      />
                    </button>
                  ))}
                </div>
              )}

              {user?.role === "admin" && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label className="inline-flex min-h-10 cursor-pointer items-center rounded-lg border border-slate-300 px-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 has-disabled:cursor-not-allowed has-disabled:opacity-50">
                    {uploadProductImage.isPending ? "Đang tải ảnh..." : "Thêm ảnh phụ"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={uploadProductImage.isPending}
                      onChange={(event) => {
                        const file = event.currentTarget.files?.[0];
                        if (file) {
                          uploadProductImage.mutate(file, {
                            onSuccess: (response) => {
                              setUploadedImages((images) => [
                                ...images,
                                response.data.image,
                              ]);
                              setSelectedImageUrl(response.data.image.image_url);
                            },
                          });
                        }
                        event.currentTarget.value = "";
                      }}
                    />
                  </label>
                  <span className="text-xs text-slate-500">
                    JPEG, PNG hoặc WebP · tối đa 4 MB
                  </span>
                  {uploadProductImage.isError && (
                    <p className="w-full text-sm text-rose-700" role="alert">
                      {uploadProductImage.error.message}
                    </p>
                  )}
                  {uploadProductImage.isSuccess && (
                    <p className="w-full text-sm text-emerald-700" role="status">
                      Đã thêm ảnh phụ vào thư viện sản phẩm.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
          </div>

          <div className="min-w-0 flex flex-col">
            <div className="relative mb-5 flex h-8 items-center overflow-hidden bg-[#111] sm:mb-7 sm:h-9.5">
              <div className="flex animate-marquee-fast whitespace-nowrap text-[8px] font-black uppercase tracking-[0.12em] text-white sm:text-[9px] sm:tracking-[0.16em]">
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
            <div className="flex items-center justify-between gap-3">
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#555555]">
                NEXORA / {product.branch}
              </p>
              <p className="w-fit shrink-0 border px-1.5 py-1 text-[10px] font-semibold text-[#555]">
                NEW RELEASE
              </p>
            </div>
            <h1 className="mt-2 flex flex-col text-2xl font-medium tracking-tight text-[#111111] font-manrope sm:text-3xl lg:text-[34px]">
              {product.name}
              <span className="mt-1 text-sm text-[#626262c9] sm:text-base">
                Powerful performance. Precision engineering.
              </span>
            </h1>

            <div className="mt-4 flex flex-wrap items-center justify-start gap-x-4 gap-y-2 text-sm">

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

            <div className="mt-5 rounded-2xl sm:mt-6">
              <div className="flex flex-wrap items-baseline gap-3">
                {price !== null ? (
                  <span className="text-2xl font-bold text-slate-900 font-manrope sm:text-[31px]">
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

              <span className="mt-4 flex font-medium text-[#666] sm:mt-5">
                {product.stock_quantity > 0
                  ? <span className="flex items-center gap-1 font-bold text-sm"><RiCheckboxBlankCircleFill size={10} color="green" /> In stock - <span className="font-medium text-[#888]">Inventory {product.stock_quantity}</span></span>
                  : "Tạm hết hàng"}
              </span>

              {product.variant_options.colors.length > 0 && (
                <fieldset className="mt-5 border-t border-[#e5e5e2] pt-4 sm:mt-6">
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
                <fieldset className="mt-6 sm:mt-7">
                  <p className="text-[#111111] text-xs font-semibold">Stogare + Memory</p>
                  <div className="mt-3 grid grid-cols-1 gap-2 min-[380px]:grid-cols-2 sm:grid-cols-3">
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
                          className={`min-w-0 border px-2 py-2.5 font-semibold transition sm:px-3 ${isSelected
                            ? "bg-[#171717] text-white"
                            : "border-slate-200 hover:border-slate-400"
                            } disabled:cursor-not-allowed disabled:opacity-40 `}
                        >
                          <div className="flex gap-1 items-center justify-center">
                            <span className="text-[11px] sm:text-xs">
                              {option.storage_gb !== null
                                ? `${option.storage_gb} GB`
                                : "Default"}
                            </span>
                            <span>+</span>
                            <span className="text-[11px] sm:text-xs">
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

              <div className="mb-2 mt-5 flex sm:mt-6">
                <p className="flex flex-col gap-3 text-sm leading-6 text-[#5f5f5f]">{product.description} <span className="cursor-pointer text-xs font-bold text-black underline underline-offset-2">View all description</span></p>
              </div>

              <div className="mt-6 flex flex-col gap-3 sm:mt-8">
                {/* Row: quantity + add to cart + like */}
                <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-stretch gap-1.5 sm:flex sm:gap-2">
                  {/* Quantity stepper */}
                  <div className="flex items-center border border-gray-300 rounded-sm overflow-hidden shrink-0">
                    <button
                      type="button"
                      onClick={decreaseQty}
                      disabled={quantity <= 1}
                      className="flex h-full w-8 items-center justify-center text-lg font-light text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 sm:w-10"
                      aria-label="Giảm số lượng"
                    >
                      −
                    </button>
                    <span className="w-8 select-none py-3.5 text-center text-sm font-medium sm:w-10">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={increaseQty}
                      disabled={!selectedVariant || quantity >= selectedVariant.stock_quantity}
                      className="flex h-full w-8 items-center justify-center text-lg font-light text-gray-700 transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 sm:w-10"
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
                    className="inline-flex min-w-0 items-center justify-center gap-1 bg-[#101820] px-2 py-3 text-xs font-semibold leading-5 text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:bg-slate-300 sm:flex-1 sm:gap-2 sm:px-5 sm:py-3.5 sm:text-sm"
                  >
                    <RiShoppingBagLine className="shrink-0" size={19} />
                    {addToCart.isPending
                      ? "Đang thêm vào giỏ..."
                      : canAddToCart
                        ? "Thêm vào giỏ hàng"
                        : "Phiên bản này đã hết hàng."}
                  </button>

                  {/* Like button */}
                  <button
                    type="button"
                    className="flex shrink-0 items-center justify-center rounded-sm border border-gray-300 px-2.5 py-3 text-gray-600 sm:px-3.5 sm:py-3.5"
                    aria-label="Yêu thích"
                  >
                    <RiHeartLine size={20} />
                  </button>
                </div>

                {/* Buy Now */}
                <button
                  type="button"
                  disabled={!canAddToCart}
                  className="min-h-12 w-full border border-[#101820] py-3 text-sm font-semibold text-[#101820] transition hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 sm:py-3.5"
                >
                  Mua ngay
                </button>
              </div>

              {addToCart.isSuccess && (
                <p role="status" className="mt-3 text-sm text-emerald-700">
                  Added to cart
                </p>
              )}
              {addToCart.isError && (
                <p role="alert" className="mt-3 text-sm text-rose-700">
                  <span>Đăng nhập để thêm sản phẩm vào giỏ hàng.</span>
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

              <div className="mt-5 grid gap-2 border-t border-[#e5e5e2] pt-4 text-sm text-slate-600 sm:grid-cols-3 sm:gap-3">
                <div className="flex items-center gap-2 px-1 py-2 sm:px-3 sm:py-0">
                  <RiTruckLine className="shrink-0 text-slate-800" size={19} />
                  <p className="flex flex-col ">
                    <span className="text-sm text-[#111111] font-semibold">Free shiping</span>
                    <span className="text-xs text-[#777777]">On orders over $499</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 border-y border-[#e5e5e2] px-1 py-3 sm:border-y-0 sm:border-x sm:px-3 sm:py-0">
                  <RiCornerUpLeftFill
                    className="shrink-0 text-slate-800"
                    size={19}
                  />
                  <p className="flex flex-col ">
                    <span className="text-sm text-[#111111] font-semibold">30-day returns</span>
                    <span className="text-xs text-[#777777]">Simple and stress-free</span>
                  </p>
                </div>

                <div className="flex items-center gap-2 px-1 py-2 sm:px-3 sm:py-0">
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
      </div>
    </main>
  );
}
