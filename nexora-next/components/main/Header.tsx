"use client";
import Image from "next/image";
import {
  RiArrowDownSLine,
  RiCloseLine,
  RiMenuLine,
  RiSearchLine,
  RiShoppingBagLine,
  RiUserLine,
} from "@remixicon/react";
import Link from "next/link";
import { useState, type FocusEvent, type KeyboardEvent } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useGetCartItems } from "@/hooks/useProduct";

const navigationItems = [
  {
    text: "Phone",
    path: "/phone",
    description: "Discover the phone that suits your needs.",
    items: ["iPhone", "Samsung Galaxy", "Xiaomi", "New Phone"],
    images: ["/iphone-14-promax-deep-purple-reseller-com-vn-3.webp", "/images (2).jpg", "/mieng-dan-camera-iphone-14-pro-14-pro-max-jcpal-tim-thumb-650x650.png"],
  },
  {
    text: "Laptop",
    path: "/laptop",
    description: "Thiết bị cho công việc, học tập và giải trí.",
    items: ["MacBook", "Laptop gaming", "Laptop văn phòng", "Laptop mới"],
  },
  {
    text: "Tablet",
    path: "/tablet",
    description: "Máy tính bảng cho sáng tạo và giải trí mọi lúc.",
    items: ["iPad", "Samsung Galaxy Tab", "Máy tính bảng Android", "Phụ kiện"],
  },
  {
    text: "Best Sellers",
    path: "/best-sellers",
    description: "Những sản phẩm được khách hàng lựa chọn nhiều nhất.",
    items: ["Điện thoại bán chạy", "Laptop bán chạy", "Tablet bán chạy"],
  },
  {
    text: "Branch",
    path: "/branch",
    description: "Tìm sản phẩm theo thương hiệu yêu thích.",
    items: ["Apple", "Samsung", "ASUS", "Xiaomi"],
  },
  {
    text: "Support",
    path: "/support",
    description: "Nexora luôn sẵn sàng hỗ trợ bạn.",
    items: ["Liên hệ hỗ trợ", "Chính sách bảo hành", "Giao hàng và đổi trả"],
  },
  {
    text: "Build A Set",
    path: "/build-a-set",
    description: "Kết hợp thiết bị và phụ kiện theo nhu cầu của bạn.",
    items: ["Thiết lập góc làm việc", "Bộ gaming", "Phụ kiện gợi ý"],
  },
  {
    text: "Sale",
    path: "/sale",
    description: "Ưu đãi hiện có dành cho các sản phẩm được chọn.",
    items: ["Ưu đãi điện thoại", "Ưu đãi laptop", "Ưu đãi phụ kiện"],
  },
];

export function NavLink({
  text,
  path,
  onActivate,
}: {
  text: string;
  path: string;
  onActivate: () => void;
}) {
  return (
    <Link
      href={path}
      onMouseEnter={onActivate}
      onFocus={onActivate}
      className="whitespace-nowrap border-b-2 border-transparent py-2 text-sm font-semibold uppercase transition-colors hover:border-[#FEE715] hover:text-slate-600 focus-visible:border-[#FEE715] focus-visible:outline-none"
    >
      {text}
    </Link>
  );
}

export default function Header() {
  const { user, isAuthenticated } = useAuth();
  const { data: cartData } = useGetCartItems(user?.id ?? null, isAuthenticated);
  const cartCount = cartData?.data.total_quantity ?? 0;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const activeItem =
    activeIndex === null ? null : navigationItems[activeIndex];

  const handleBlur = (event: FocusEvent<HTMLElement>) => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setActiveIndex(null);
    }
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "Escape") {
      setActiveIndex(null);
      setIsMobileMenuOpen(false);
    }
  };

  return (
    <header
      className="relative z-30 flex w-full flex-col border-b border-slate-200 bg-white"
      onMouseLeave={() => {
        if (window.matchMedia("(min-width: 1024px)").matches) {
          setActiveIndex(null);
        }
      }}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    >
      <div className="flex min-h-16 w-full items-center justify-between gap-3 px-4 py-3 sm:min-h-20 sm:px-6 lg:px-12 xl:px-20">
        <Link
          href="/"
          aria-label="Go to homepage"
          className="shrink-0 text-lg font-bold tracking-[0.16em] text-[#101820] sm:text-xl sm:tracking-[0.2em]"
          onMouseEnter={() => {
            setActiveIndex(null);
            setIsMobileMenuOpen(false);
          }}
        >
          NEXORA
        </Link>

        <nav
          aria-label="Danh mục cửa hàng"
          className="hidden min-w-0 items-center gap-4 xl:gap-7 lg:flex"
        >
          {navigationItems.map((item, index) => (
            <NavLink
              key={item.text}
              text={item.text}
              path={item.path}
              onActivate={() => setActiveIndex(index)}
            />
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-3 text-slate-700 sm:gap-4">
          <button
            type="button"
            aria-label="Tìm kiếm"
            className="rounded-md p-1.5 hover:text-black sm:p-2"
          >
            <RiSearchLine size={20} />
          </button>
          <Link
            href={user ? "/profile" : "/auth/login"}
            aria-label="Tài khoản"
            className="rounded-md p-1.5 hover:text-black sm:p-2"
          >
            <RiUserLine size={20} />
          </Link>
          <Link
            href="/cart"
            aria-label={`Giỏ hàng${cartCount > 0 ? `, ${cartCount} sản phẩm` : ""}`}
            className="relative rounded-md p-1.5 hover:text-black sm:p-2"
          >
            <RiShoppingBagLine size={20} />
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 flex min-h-4 min-w-4 items-center justify-center rounded-full bg-rose-600 px-1 text-[10px] font-bold leading-none text-white">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label={isMobileMenuOpen ? "Đóng menu" : "Mở menu"}
            aria-expanded={isMobileMenuOpen}
            aria-controls="mobile-navigation"
            className="rounded-md p-1.5 hover:bg-slate-100 lg:hidden sm:p-2"
            onClick={() => {
              setIsMobileMenuOpen((open) => !open);
              setActiveIndex(null);
            }}
          >
            {isMobileMenuOpen ? <RiCloseLine size={22} /> : <RiMenuLine size={22} />}
          </button>
        </div>
      </div>

      {isMobileMenuOpen && (
        <div
          id="mobile-navigation"
          className="border-t border-slate-100 bg-white px-4 pb-4 lg:hidden sm:px-6"
        >
          <nav aria-label="Điều hướng cửa hàng trên thiết bị di động">
            {navigationItems.map((item, index) => (
              <div
                key={item.text}
                className="flex items-center justify-between border-b border-slate-100"
              >
                <Link
                  href={item.path}
                  className="flex-1 py-3 text-sm font-semibold uppercase text-slate-800"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.text}
                </Link>
                <button
                  type="button"
                  aria-label={`${activeIndex === index ? "Ẩn" : "Xem"} thông tin ${item.text}`}
                  aria-expanded={activeIndex === index}
                  className="rounded-md p-2 text-slate-500 hover:bg-slate-100"
                  onClick={() =>
                    setActiveIndex((current) => (current === index ? null : index))
                  }
                >
                  <RiArrowDownSLine
                    size={20}
                    className={`transition-transform ${
                      activeIndex === index ? "rotate-180" : ""
                    }`}
                  />
                </button>
              </div>
            ))}
          </nav>

          {activeItem && (
            <div className="pt-4" aria-live="polite">
              <h2 className="text-base font-bold text-[#101820]">
                {activeItem.text}
              </h2>
              <p className="mt-1 text-sm leading-6 text-slate-500">
                {activeItem.description}
              </p>
              <div className="mt-3 grid grid-cols-2 gap-2">
                {activeItem.items.map((item) => (
                  <div
                    key={item}
                    className="rounded-lg bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {activeItem && (
        <div
          id="header-info"
          className="absolute left-0 p-10 top-full h-fit hidden w-full border-t border-slate-100 bg-white shadow-lg lg:block"
          aria-live="polite"
        >
          <div className="grid grid-cols-2">
            <div className="mx-auto max-w-7xl px-5 py-6 sm:px-8 lg:px-12">
            <div className="flex flex-col">
              <div>
                <h2 className="mt-1 text-2xl font-bold text-[#101820]">
                  {activeItem.text}
                </h2>
                <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
                  {activeItem.description}
                </p>
              </div>
              <div className="flex flex-col gap-3 mt-6">
                {activeItem.items.map((item) => (
                  <div
                    key={item}
                    className="text-sm font-semibold cursor-pointer underline underline-offset-4"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="grid grid-cols-3 w-fit gap-4">
            {activeItem.images?.map((img, index) => (
              <div className="relative w-40 h-40" key={index}>
                <Image src={`${img}`} fill alt="img" priority loading="eager" className="object-cover rounded-2xl"/>
              </div>
            ))}
          </div>
          </div>
        </div>
      )}
    </header>
  );
}
