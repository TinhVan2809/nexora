import { RiArrowRightSLine } from "@remixicon/react";

export default function Footer() {
  return (
    <footer className="bg-[#171717] flex flex-col text-white px-16.25 pt-16.25">
      <div className="grid grid-cols-1 md:grid-cols-[1fr_1.4fr_1fr] gap-20 ">
        <div className="flex flex-col gap-3">
          <p className="text-2xl flex gap-1 font-semibold">
            <span>N</span>
            <span>E</span>
            <span>X</span>
            <span>O</span>
            <span>R</span>
            <span>A</span>
          </p>
          <p className="text-sm text-[#AAAAAA] max-w-60">
            Considered technology for a more capable everyday.
          </p>
          <div className="flex gap-3">
            <button className="py-1.5 px-2 text-[10px] ring ring-white/50 text-white/90 ">
              FB
            </button>
            <button className="py-1.5 px-2 text-[10px] ring ring-white/50 text-white/90 ">
              IG
            </button>
            <button className="py-1.5 px-2 text-[10px] ring ring-white/50 text-white/90 ">
              ZL
            </button>
          </div>
        </div>
        <div className="grid grid-cols-2">
          <ul className="flex flex-col gap-3 text-xs">
            <li className="mb-2">Products</li>
            <li className="text-[#AAAAAA] cursor-pointer">Smartphones</li>
            <li className="text-[#AAAAAA] cursor-pointer">Laptops</li>
            <li className="text-[#AAAAAA] cursor-pointer">Tablets</li>
            <li className="text-[#AAAAAA] cursor-pointer">Accessories</li>
          </ul>
          <ul className="flex flex-col gap-3 text-xs">
            <li className="mb-2">Support</li>
            <li className="text-[#AAAAAA] cursor-pointer">Contact us</li>
            <li className="text-[#AAAAAA] cursor-pointer">Shiping & returns</li>
            <li className="text-[#AAAAAA] cursor-pointer">Warranty</li>
            <li className="text-[#AAAAAA] cursor-pointer">Orders status</li>
          </ul>
        </div>
        <div className="flex flex-col gap-9">
          <div className="flex flex-col">
            <p className="text-xs">Stay ahead</p>
            <p className="text-[#AAAAAA] text-sm">
              Product launches, considered stories, and member-only access.
            </p>
          </div>
          <div className="flex w-full border-b py-2 text-sm border-white/50">
            <input
              type="text"
              placeholder="Email address"
              className="w-full outline-0"
            />
            <button className="cursor-pointer">
              <RiArrowRightSLine color="#AAAAAA" />
            </button>
          </div>
        </div>
      </div>
      <div className="flex flex-col md:flex-row py-5 md:py-0 text-[#888] text-[10px] mt-15 min-h-16.5 border-t border-t-[#333] justify-between items-center">
        <p>© 2026 NEXORA Technologies</p>
        <nav className="flex gap-4">
          <span>Privacy</span>
          <span>Terms</span>
          <span>Accessibility</span>
        </nav>
      <p>United States / USD</p>
      </div>
    </footer>
  );
}
