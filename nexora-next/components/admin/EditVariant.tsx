"use client";

import { useUpdateVariant } from "@/hooks/useProduct";
import type { ProductVariant, UpdateVariantInput } from "@/services/type";
import { RiImageAddLine, RiLoader4Line, RiArrowLeftLine } from "@remixicon/react";
import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";

const inputClassName =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200";

function optionalNumber(value: string) {
  return value.trim() === "" ? null : Number(value);
}

function parseSpecifications(value: string): Record<string, unknown> | null {
  if (!value.trim()) return null;
  const parsed: unknown = JSON.parse(value);
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    throw new Error("Thông số bổ sung phải là một JSON object.");
  }
  return parsed as Record<string, unknown>;
}

interface EditVariantProps {
  productId: number;
  productName: string;
  variant: ProductVariant;
  onClose?: () => void;
}

export default function EditVariant({ productId, productName, variant, onClose }: EditVariantProps) {
  const [form, setForm] = useState({
    sku: variant.sku,
    price: String(variant.price),
    compare_at_price: variant.compare_at_price ? String(variant.compare_at_price) : "",
    stock_quantity: String(variant.stock_quantity),
    color: variant.color || "",
    ram_gb: variant.ram_gb ? String(variant.ram_gb) : "",
    storage_gb: variant.storage_gb ? String(variant.storage_gb) : "",
    screen_size_in: variant.screen_size_in ? String(variant.screen_size_in) : "",
    cpu: variant.cpu || "",
    gpu: variant.gpu || "",
    specifications: variant.specifications
      ? JSON.stringify(variant.specifications, null, 2)
      : "",
  });

  const [image, setImage] = useState<File | null>(null);
  const [specificationsError, setSpecificationsError] = useState("");
  const previewUrl = useMemo(
    () => (image ? URL.createObjectURL(image) : null),
    [image],
  );
  const updateVariant = useUpdateVariant(productId, Number(variant.id));

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const setField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    let specifications: Record<string, unknown> | null;
    try {
      specifications = parseSpecifications(form.specifications);
      setSpecificationsError("");
    } catch (error) {
      setSpecificationsError(
        error instanceof Error ? error.message : "JSON thông số không hợp lệ.",
      );
      return;
    }

    const input: UpdateVariantInput = {
      sku: form.sku.trim(),
      price: Number(form.price),
      compare_at_price: optionalNumber(form.compare_at_price),
      stock_quantity: Number(form.stock_quantity),
      color: form.color.trim() || null,
      ram_gb: optionalNumber(form.ram_gb),
      storage_gb: optionalNumber(form.storage_gb),
      screen_size_in: optionalNumber(form.screen_size_in),
      cpu: form.cpu.trim() || null,
      gpu: form.gpu.trim() || null,
      specifications,
      image: image || null,
    };

    updateVariant.mutate(input, {
      onSuccess: () => {
        if (onClose) {
          setTimeout(onClose, 1000);
        }
      },
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6 flex items-center gap-3">
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1 text-sm text-slate-600 hover:text-slate-900"
          >
            <RiArrowLeftLine size={18} />
            Quay lại
          </button>
        )}
        <div>
          <h2 className="text-xl font-bold text-slate-900">Cập nhật biến thể</h2>
          <p className="mt-1 text-sm text-slate-500">
            Sản phẩm: <span className="font-semibold">{productName}</span> • SKU:{" "}
            <span className="font-semibold">{variant.sku}</span>
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-7">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="grid content-start gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="text-sm font-medium text-slate-700">
              SKU <span className="text-rose-600">*</span>
              <input
                required
                maxLength={100}
                value={form.sku}
                onChange={(event) => setField("sku", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Giá bán (₫) <span className="text-rose-600">*</span>
              <input
                required
                type="number"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={(event) => setField("price", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Giá củ (₫)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.compare_at_price}
                onChange={(event) => setField("compare_at_price", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Số lượng tồn kho <span className="text-rose-600">*</span>
              <input
                required
                type="number"
                min="0"
                step="1"
                value={form.stock_quantity}
                onChange={(event) => setField("stock_quantity", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Màu sắc
              <input
                maxLength={50}
                value={form.color}
                onChange={(event) => setField("color", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              RAM (GB)
              <input
                type="number"
                min="0"
                value={form.ram_gb}
                onChange={(event) => setField("ram_gb", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Bộ nhớ (GB)
              <input
                type="number"
                min="0"
                value={form.storage_gb}
                onChange={(event) => setField("storage_gb", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Màn hình (inch)
              <input
                type="number"
                min="0"
                step="0.1"
                value={form.screen_size_in}
                onChange={(event) => setField("screen_size_in", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              CPU
              <input
                maxLength={120}
                value={form.cpu}
                onChange={(event) => setField("cpu", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              GPU
              <input
                maxLength={120}
                value={form.gpu}
                onChange={(event) => setField("gpu", event.target.value)}
                className={inputClassName}
              />
            </label>
            <label className="text-sm font-medium text-slate-700 sm:col-span-2 xl:col-span-4">
              Thông số bổ sung (JSON)
              <textarea
                rows={7}
                value={form.specifications}
                onChange={(event) => setField("specifications", event.target.value)}
                className={inputClassName}
                placeholder={'{\n  "Model": "iPhone 17 Pro",\n  "Display": "6.3-inch OLED",\n  "Camera": "48 MP",\n  "Battery": "All-day battery",\n  "Operating system": "iOS",\n  "Connectivity": "5G, Wi-Fi 7",\n  "Dimensions": "149.6 x 71.5 x 8.25 mm",\n  "In the box": "Phone, cable",\n  "Warranty": "12 months"\n}'}
              />
              <span className="mt-1 block text-xs font-normal text-slate-500">
                Dùng cho thông số theo từng dòng sản phẩm; RAM, bộ nhớ, CPU/GPU và màn hình có trường riêng.
              </span>
            </label>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Ảnh biến thể
              <span className="mt-1.5 flex min-h-52 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-slate-500 hover:bg-slate-100">
                {previewUrl ? (
                  <span className="relative block h-52 w-full">
                    <Image
                      src={previewUrl}
                      alt="Xem trước ảnh biến thể"
                      fill
                      unoptimized
                      className="object-contain p-3"
                    />
                  </span>
                ) : variant.image_url ? (
                  <span className="relative block h-52 w-full">
                    <Image
                      src={`${process.env.NEXT_PUBLIC_IMAGE_URL}${variant.image_url}`}
                      alt={variant.sku}
                      fill
                      className="object-contain p-3"
                    />
                  </span>
                ) : (
                  <>
                    <RiImageAddLine size={34} className="text-slate-400" />
                    <span className="mt-2 text-sm font-semibold text-slate-700">
                      Chọn ảnh để tải lên
                    </span>
                    <span className="mt-1 px-4 text-xs text-slate-500">
                      JPEG, PNG hoặc WebP; tối đa 10 MB
                    </span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="sr-only"
                  onChange={(event) => setImage(event.target.files?.[0] ?? null)}
                />
              </span>
            </label>
            {image && (
              <p className="mt-2 truncate text-xs text-slate-500">
                {image.name} · ảnh sẽ được chuyển sang WebP khi tải lên
              </p>
            )}
          </div>
        </div>

        {specificationsError && (
          <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            {specificationsError}
          </p>
        )}
        {updateVariant.isError && (
          <div role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            Không thể cập nhật biến thể: {updateVariant.error.message}
          </div>
        )}
        {updateVariant.isSuccess && (
          <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            Đã cập nhật biến thể thành công!
          </p>
        )}

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              disabled={updateVariant.isPending}
              className="inline-flex min-w-32 items-center justify-center rounded-[20px] border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              Hủy
            </button>
          )}
          <button
            type="submit"
            disabled={updateVariant.isPending}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-[20px] bg-[#101820] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateVariant.isPending && <RiLoader4Line className="animate-spin" size={18} />}
            {updateVariant.isPending ? "Đang lưu..." : "Lưu thay đổi"}
          </button>
        </div>
      </form>
    </section>
  );
}
