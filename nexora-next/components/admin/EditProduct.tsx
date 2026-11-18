"use client";

import { useGetDetail, useGetProductOptions, useUpdateProductInfo, useDeleteVariant } from "@/hooks/useProduct";
import type { UpdateProductInfoInput } from "@/services/type";
import { RiLoader4Line, RiArrowLeftLine, RiDeleteBinLine, RiImageAddLine } from "@remixicon/react";
import Image from "next/image";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import EditVariant from "./EditVariant";

const inputClassName =
  "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-slate-500 focus:ring-2 focus:ring-slate-200";

function getImageUrl(imageUrl: string) {
  if (/^https?:\/\//i.test(imageUrl)) {
    return imageUrl;
  }

  const imageBaseUrl = process.env.NEXT_PUBLIC_IMAGE_URL;
  return imageBaseUrl
    ? new URL(imageUrl, `${imageBaseUrl.replace(/\/+$/, "")}/`).toString()
    : imageUrl;
}

interface EditProductProps {
  productId: number;
  onClose?: () => void;
}

export default function EditProduct({ productId, onClose }: EditProductProps) {
  const { data, isPending, isError, error } = useGetDetail(productId);
  const options = useGetProductOptions();
  const updateProductInfo = useUpdateProductInfo(productId);

  const product = data?.data?.product;
  const variants = product?.variants ?? [];

  const [form, setForm] = useState({
    name: "",
    category_id: "",
    brand_id: "",
    description: "",
  });
  const [image, setImage] = useState<File | null>(null);
  const previewUrl = useMemo(
    () => (image ? URL.createObjectURL(image) : null),
    [image],
  );

  const [isFormInitialized, setIsFormInitialized] = useState(false);
  const [editingVariantId, setEditingVariantId] = useState<number | null>(null);
  const [deletingVariantId, setDeletingVariantId] = useState<number | null>(null);
  
  const deleteVariant = useDeleteVariant(productId);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  // Initialize form when product data is loaded
  if (product && !isFormInitialized) {
    setForm({
      name: product.name,
      category_id: String(product.category_id),
      brand_id: String(product.brand_id),
      description: product.description || "",
    });
    setIsFormInitialized(true);
  }

  const setField = (field: keyof typeof form, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const input: UpdateProductInfoInput = {
      name: form.name.trim(),
      category_id: Number(form.category_id),
      brand_id: Number(form.brand_id),
      description: form.description.trim(),
      image,
    };

    updateProductInfo.mutate(input, {
      onSuccess: () => setImage(null),
    });
  };

  const handleDeleteVariant = () => {
    if (!deletingVariantId) return;
    deleteVariant.mutate(deletingVariantId, {
      onSuccess: () => {
        setDeletingVariantId(null);
      }
    });
  };

  if (isPending) {
    return (
      <div className="flex items-center justify-center p-12">
        <RiLoader4Line className="animate-spin text-slate-400" size={32} />
      </div>
    );
  }

  if (isError) {
    return (
      <div role="alert" className="rounded-2xl border border-rose-200 bg-rose-50 p-6">
        <p className="font-semibold text-rose-800">Không thể tải thông tin sản phẩm</p>
        <p className="mt-1 text-sm text-rose-700">{error.message}</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div role="alert" className="rounded-2xl border border-slate-200 bg-slate-50 p-6">
        <p className="text-slate-700">Không tìm thấy sản phẩm</p>
      </div>
    );
  }

  if (editingVariantId) {
    const variant = variants.find((v) => Number(v.id) === editingVariantId);
    if (variant) {
      return (
        <EditVariant
          productId={productId}
          productName={product.name}
          variant={variant}
          onClose={() => setEditingVariantId(null)}
        />
      );
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {/* Delete Variant Confirmation Modal */}
      {deletingVariantId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
            <h3 className="text-lg font-bold text-slate-900">Xác nhận xóa biến thể</h3>
            <p className="mt-2 text-sm text-slate-600">
              Bạn có chắc chắn muốn xóa biến thể này?
              <br />
              <span className="text-rose-600 font-semibold">Lưu ý:</span> Sản phẩm phải có ít nhất 1 biến thể.
            </p>
            {deleteVariant.isError && (
              <p className="mt-3 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
                {deleteVariant.error.message}
              </p>
            )}
            <div className="mt-6 flex gap-3 justify-end">
              <button
                onClick={() => setDeletingVariantId(null)}
                disabled={deleteVariant.isPending}
                className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Hủy
              </button>
              <button
                onClick={handleDeleteVariant}
                disabled={deleteVariant.isPending}
                className="rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-50"
              >
                {deleteVariant.isPending ? "Đang xóa..." : "Xác nhận xóa"}
              </button>
            </div>
          </div>
        </div>
      )}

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
          <h2 className="text-xl font-bold text-slate-900">Cập nhật sản phẩm</h2>
          <p className="mt-1 text-sm text-slate-500">
            Chỉnh sửa thông tin chung và các biến thể của sản phẩm
          </p>
        </div>
      </div>

      {options.isError && (
        <div role="alert" className="mb-5 rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
          Không tải được thương hiệu và danh mục: {options.error.message}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-7">
        <div>
          <h3 className="font-semibold text-slate-900">Thông tin chung</h3>
          <p className="mt-1 text-sm text-slate-500 mb-4">
            Cập nhật tên, danh mục và mô tả sản phẩm
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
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
              Thương hiệu <span className="text-rose-600">*</span>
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
          <label className="mt-4 block max-w-sm text-sm font-medium text-slate-700">
            Ảnh đại diện sản phẩm
            <span className="mt-1.5 flex min-h-52 cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-center transition hover:border-slate-500 hover:bg-slate-100">
              {previewUrl || product.image_url ? (
                <span className="relative block h-52 w-full">
                  <Image
                    src={
                      previewUrl ||
                      (product.image_url ? getImageUrl(product.image_url) : "")
                    }
                    alt={product.name}
                    fill
                    unoptimized
                    className="object-contain p-3"
                  />
                </span>
              ) : (
                <>
                  <RiImageAddLine size={34} className="text-slate-400" />
                  <span className="mt-2 text-sm font-semibold text-slate-700">
                    Chọn ảnh đại diện mới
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
            <span className="mt-1 block text-xs font-normal text-slate-500">
              JPEG, PNG hoặc WebP; tối đa 4 MB. Ảnh sẽ được chuyển sang WebP.
            </span>
          </label>
        </div>

        {updateProductInfo.isError && (
          <div role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">
            Không thể cập nhật: {updateProductInfo.error.message}
          </div>
        )}
        {updateProductInfo.isSuccess && (
          <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-700">
            Đã cập nhật thông tin sản phẩm thành công!
          </p>
        )}

        <div className="flex justify-end border-t border-slate-200 pt-5">
          <button
            type="submit"
            disabled={updateProductInfo.isPending || options.isPending || options.isError}
            className="inline-flex min-w-40 items-center justify-center gap-2 rounded-[20px] bg-[#101820] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {updateProductInfo.isPending && <RiLoader4Line className="animate-spin" size={18} />}
            {updateProductInfo.isPending ? "Đang lưu..." : "Lưu thông tin"}
          </button>
        </div>
      </form>

      <div className="mt-8 border-t border-slate-200 pt-6">
        <h3 className="font-semibold text-slate-900">
          Biến thể sản phẩm ({variants.length})
        </h3>
        <p className="mt-1 text-sm text-slate-500 mb-4">
          Click vào biến thể để chỉnh sửa thông tin
        </p>

        {variants.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center">
            <p className="text-sm text-slate-500">Chưa có biến thể nào</p>
          </div>
        ) : (
          <div className="space-y-3">
            {variants.map((variant) => (
              <div
                key={variant.id}
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white p-4 transition hover:border-slate-300 hover:shadow-sm"
              >
                <button
                  type="button"
                  onClick={() => setEditingVariantId(Number(variant.id))}
                  className="flex-1 text-left"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="font-medium text-slate-900">{variant.sku}</p>
                      <p className="mt-1 text-sm text-slate-500">
                        {[
                          variant.color,
                          variant.ram_gb && `${variant.ram_gb}GB RAM`,
                          variant.storage_gb && `${variant.storage_gb}GB`,
                        ]
                          .filter(Boolean)
                          .join(" • ")}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold text-slate-900">
                        {new Intl.NumberFormat("vi-VN", {
                          style: "currency",
                          currency: "VND",
                        }).format(variant.price)}
                      </p>
                      <p className="text-sm text-slate-500">
                        Tồn kho: {variant.stock_quantity}
                      </p>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setDeletingVariantId(Number(variant.id))}
                  className="shrink-0 rounded-lg p-2 text-red-600 transition hover:bg-red-50"
                  title="Xóa biến thể"
                >
                  <RiDeleteBinLine size={20} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
