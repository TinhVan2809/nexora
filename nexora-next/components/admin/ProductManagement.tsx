"use client";

import CreateProduct from "@/components/admin/CreateProduct";
import ProductList from "@/components/admin/ProductList";
import SearchProduct from "@/components/admin/SearchProduct";
import { useState } from "react";

export default function ProductManagement() {
  const [isCreating, setIsCreating] = useState(false);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <SearchProduct />
        <button
          type="button"
          onClick={() => setIsCreating((visible) => !visible)}
          aria-expanded={isCreating}
          className="shrink-0 rounded-[20px] bg-[#101820] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          {isCreating ? "Đóng biểu mẫu" : "Thêm sản phẩm mới"}
        </button>
      </div>

      {isCreating && <CreateProduct />}
      
      <ProductList />
    </div>
  );
}
