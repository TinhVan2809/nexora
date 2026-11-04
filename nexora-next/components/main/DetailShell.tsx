"use client";

import { ProductDetailResponse, ProductVariant } from "@/services/type";
import { useState } from "react";

interface DetailShellProps {
  product: ProductDetailResponse["data"]["product"];
}

interface SpecificationItem {
  label: string;
  value: string | null | undefined;
}

export default function DetailShell({ product }: DetailShellProps) {
  const [tabs, setTabs] = useState("overview-panel");
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(
    product.variants[0] || null
  );

  console.log(product);

  return (
    <section className="px-10" id="details">
      <div className="border-b border-[#e5e5e2] flex gap-4">
        <button
          onClick={() => setTabs("overview-panel")}
          className={`py-4 text-sm text-[#777] bg-white font-semibold ${tabs === "overview-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Overview
        </button>
        <button
          onClick={() => setTabs("specifications-panel")}
          className={`py-4 text-sm text-[#777] bg-white font-semibold ${tabs === "specifications-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Specifications
        </button>
        <button
          onClick={() => setTabs("shipping-panel")}
          className={`py-4 text-sm text-[#777] bg-white font-semibold ${tabs === "shipping-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Shipping &amp; Returns
        </button>
        <button
          onClick={() => setTabs("reviews-panel")}
          className={`py-4 text-sm text-[#777] bg-white font-semibold ${tabs === "reviews-panel" && "border-b-2 border-b-[#111] text-[#111]!"}`}
        >
          Reviews
        </button>
      </div>
      <div className="p-10">
        {tabs === "overview-panel" && (
          <div className="grid grid-cols-1 sm:grid-cols-2 p-5">
            <div className="flex justify-center items-start flex-col">
              <span className="text-xs sm:text-sm">BUILT FOR MORE</span>
              <h2 className="text-2xl md:text-4xl font-semibold">
                Pro power, refined.
              </h2>
            </div>
            <div className="text-sm text-[#777]">
              <p>
                {product.description || 
                  `The ${product.name} is built from aerospace-grade titanium and
                  precision-milled glass for exceptional strength without excess
                  weight. Its adaptive display stays vivid in direct sunlight
                  while remaining comfortable after dark.`}
              </p>
            </div>
          </div>
        )}
        {tabs === "specifications-panel" && (
          <SpecificationsPanel
            product={product}
            selectedVariant={selectedVariant}
            onVariantChange={setSelectedVariant}
          />
        )}
        {tabs === "shipping-panel" && <p>Shipping panel</p>}
        {tabs === "reviews-panel" && <p>Reviews panel</p>}
      </div>
    </section>
  );
}

interface SpecificationsPanelProps {
  product: ProductDetailResponse["data"]["product"];
  selectedVariant: ProductVariant | null;
  onVariantChange: (variant: ProductVariant) => void;
}

export function SpecificationsPanel({
  product,
  selectedVariant,
  onVariantChange,
}: SpecificationsPanelProps) {
  // Nếu không có variant nào được chọn, chọn variant đầu tiên
  const activeVariant = selectedVariant || product.variants[0];

  if (!activeVariant) {
    return <div className="text-center text-gray-500">No specifications available</div>;
  }

  // Xây dựng danh sách specifications từ variant
  const specifications: SpecificationItem[] = [
    { label: "Brand", value: product.branch },
    { label: "Model", value: product.name },
    { label: "Display", value: activeVariant.screen_size_in ? `${activeVariant.screen_size_in}-inch` : null },
    { label: "Memory", value: activeVariant.ram_gb ? `${activeVariant.ram_gb} GB` : null },
    { label: "Camera", value: activeVariant.camera },
    { label: "Storage", value: activeVariant.storage_gb ? `${activeVariant.storage_gb} GB` : null },
    { label: "Processor", value: activeVariant.processor || activeVariant.cpu },
    { label: "Battery", value: activeVariant.battery },
    { label: "Connectivity", value: activeVariant.connectivity },
    { label: "Dimensions", value: activeVariant.dimensions },
    { label: "In the box", value: activeVariant.in_the_box },
    { label: "Warranty", value: activeVariant.warranty },
    { label: "Operating system", value: activeVariant.operating_system },
  ];

  // Lọc bỏ các specification không có giá trị
  const validSpecifications = specifications.filter((spec) => spec.value);

  // Chia specifications thành 2 cột
  const midpoint = Math.ceil(validSpecifications.length / 2);
  const leftColumn = validSpecifications.slice(0, midpoint);
  const rightColumn = validSpecifications.slice(midpoint);

  return (
    <div className="max-w-7xl mx-auto">
      {/* Variant Selector */}
      {product.variants.length > 1 && (
        <div className="mb-8 pb-6 border-b border-gray-200">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">
            Select Configuration:
          </h3>
          <div className="flex flex-wrap gap-3">
            {product.variants.map((variant) => (
              <button
                key={variant.id}
                onClick={() => onVariantChange(variant)}
                className={`px-4 py-2 text-sm border rounded-md transition-colors ${
                  activeVariant.id === variant.id
                    ? "border-[#111] bg-[#111] text-white"
                    : "border-gray-300 bg-white text-gray-700 hover:border-gray-400"
                }`}
              >
                {variant.color && <span>{variant.color}</span>}
                {variant.storage_gb && variant.ram_gb && (
                  <span className="ml-1">
                    ({variant.storage_gb}GB / {variant.ram_gb}GB)
                  </span>
                )}
                {variant.storage_gb && !variant.ram_gb && (
                  <span className="ml-1">({variant.storage_gb}GB)</span>
                )}
                {!variant.storage_gb && variant.ram_gb && (
                  <span className="ml-1">({variant.ram_gb}GB RAM)</span>
                )}
                {!variant.color && !variant.storage_gb && !variant.ram_gb && (
                  <span>SKU: {variant.sku}</span>
                )}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Specifications Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-16 gap-y-6">
        {/* Left Column */}
        <div className="space-y-6">
          {leftColumn.map((spec, index) => (
            <SpecificationRow key={index} label={spec.label} value={spec.value!} />
          ))}
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {rightColumn.map((spec, index) => (
            <SpecificationRow key={index} label={spec.label} value={spec.value!} />
          ))}
        </div>
      </div>
    </div>
  );
}

interface SpecificationRowProps {
  label: string;
  value: string;
}

function SpecificationRow({ label, value }: SpecificationRowProps) {
  return (
    <div className="flex justify-between items-start py-3 border-b border-gray-100">
      <span className="text-sm font-medium text-gray-900 w-1/3">{label}</span>
      <span className="text-sm text-gray-600 w-2/3 text-right">{value}</span>
    </div>
  );
}
 