"use client";

import { useCreateProduct, useGetProductOptions } from "@/hooks/useProduct";
import type { CreateProductInput } from "@/services/type";
import { RiImageAddLine, RiLoader4Line } from "@remixicon/react";
import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";

const initialForm = {
  name: "",
  category_id: "",
  brand_id: "",
  description: "",
  sku: "",
  price: "",
  compare_at_price: "",
  stock_quantity: "0",
  color: "",
  ram_gb: "",
  storage_gb: "",
  screen_size_in: "",
  cpu: "",
  gpu: "",
};

const inputClassName =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200";

function optionalNumber(value: string) {
  return value.trim() === "" ? null : Number(value);
}

export default function CreateProduct() {
  const [form, setForm] = useState(initialForm);
  const [image, setImage] = useState<File | null>(null);
  const previewUrl = useMemo(
    () => (image ? URL.createObjectURL(image) : null),
    [image],
  );
  const options = useGetProductOptions();
  const createProduct = useCreateProduct();

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const setField = (field: keyof typeof initialForm, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!image) {
      return;
    }

    const input: CreateProductInput = {
      name: form.name.trim(),
      category_id: Number(form.category_id),
      brand_id: Number(form.brand_id),
      description: form.description.trim(),
      image,
      variant: {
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
      },
    };

    createProduct.mutate(input, {
      onSuccess: () => {
        setForm(initialForm);
        setImage(null);
      },
    });
  };

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      <div className="mb-6">
        <h2 className="text-xl font-bold text-slate-900">Thêm sản phẩm mới</h2>
        <p className="mt-1 text-sm text-slate-500">
          Thông tin sản phẩm, biến thể đầu tiên và ảnh đại diện.
        </p>
      </div>

      {options.isError && (
        <div role="alert" className="mb-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          Không tải được thương hiệu và danh mục: {options.error.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="grid content-start gap-4 sm:grid-cols-2">
            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Tên sản phẩm <span className="text-rose-600">*</span>
              <input
                required
                maxLength={255}
                value={form.name}
                onChange={(event) => setField("name", event.target.value)}
                className={inputClassName}
                placeholder="Ví dụ: iPhone 17 Pro"
              />
            </label>

            <label className="text-sm font-medium text-slate-700">
              Danh mục <span className="text-rose-600">*</span>
              <select
                required
                value={form.category_id}
                onChange={(event) => setField("category_id", event.target.value)}
                disabled={options.isPending || options.isError}
                className={inputClassName}
              >
                <option value="">Chọn danh mục</option>
                {options.data?.data.categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700">
              Thương hiệu / branch <span className="text-rose-600">*</span>
              <select
                required
                value={form.brand_id}
                onChange={(event) => setField("brand_id", event.target.value)}
                disabled={options.isPending || options.isError}
                className={inputClassName}
              >
                <option value="">Chọn thương hiệu</option>
                {options.data?.data.brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>
                    {brand.name}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-medium text-slate-700 sm:col-span-2">
              Mô tả
              <textarea
                rows={4}
                value={form.description}
                onChange={(event) => setField("description", event.target.value)}
                className={inputClassName}
                placeholder="Mô tả thông tin và tính năng sản phẩm"
              />
            </label>
          </div>

          <div>
            <label className="text-sm font-medium text-slate-700">
              Ảnh sản phẩm <span className="text-rose-600">*</span>
              <span className="mt-1.5 flex min-h-52 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-slate-500 hover:bg-slate-100">
                {previewUrl ? (
                  <span className="relative block h-52 w-full">
                    <Image
                      src={previewUrl}
                      alt="Xem trước ảnh sản phẩm"
                      fill
                      unoptimized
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
                  required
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

        <div className="border-t border-slate-200 pt-6">
          <h3 className="font-semibold text-slate-900">Biến thể đầu tiên</h3>
          <p className="mt-1 text-sm text-slate-500">
            Mỗi sản phẩm cần ít nhất một biến thể với SKU riêng.
          </p>

          <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <label className="text-sm font-medium text-slate-700">
              SKU <span className="text-rose-600">*</span>
              <input
                required
                maxLength={100}
                value={form.sku}
                onChange={(event) => setField("sku", event.target.value)}
                className={inputClassName}
                placeholder="IP17P-256-BLK"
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
                placeholder="29990000"
              />
            </label>
            <label className="text-sm font-medium text-slate-700">
              Giá so sánh (₫)
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.compare_at_price}
                onChange={(event) => setField("compare_at_price", event.target.value)}
                className={inputClassName}
                placeholder="32990000"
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
                placeholder="Đen"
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
          </div>
        </div>

        {createProduct.isError && (
          <div role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            Không thể thêm sản phẩm: {createProduct.error.message}
          </div>
        )}
        {createProduct.isSuccess && (
          <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            Đã thêm sản phẩm thành công.
          </p>
        )}

        <div className="flex justify-end border-t border-slate-200 pt-5">
          <button
            type="submit"
            disabled={
              createProduct.isPending ||
              options.isPending ||
              options.isError ||
              !image
            }
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-[20px] bg-[#101820] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {createProduct.isPending && <RiLoader4Line className="animate-spin" size={18} />}
            {createProduct.isPending ? "Đang lưu..." : "Thêm sản phẩm"}
          </button>
        </div>
      </form>
    </section>
  );
}
