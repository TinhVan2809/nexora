import { Suspense } from "react";
import BestSellers from "@/components/main/BestSellers";

export const metadata = {
  title: "Sản phẩm bán chạy | Nexora",
  description: "Khám phá những sản phẩm được khách hàng Nexora lựa chọn nhiều nhất.",
};

export default function BestSellersPage() {
  return (
    <Suspense
      fallback={
        <section
          aria-busy="true"
          aria-label="Đang tải sản phẩm bán chạy"
          className="min-h-72 animate-pulse bg-neutral-50"
        />
      }
    >
      <BestSellers />
    </Suspense>
  );
}
