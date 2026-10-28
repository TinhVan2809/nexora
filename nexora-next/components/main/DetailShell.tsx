"use client";

import { useState } from "react";

export default function DetailShell() {
  const [tabs, setTabs] = useState("overview-panel");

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
              <h2 className="text-2xl md:text-4xl font-semibold">Pro power, refined.</h2>
            </div>
            <div className="text-sm text-[#777]">
              <p>
                The X Pro Max is built from aerospace-grade titanium and
                precision-milled glass for exceptional strength without excess
                weight. Its adaptive display stays vivid in direct sunlight
                while remaining comfortable after dark.
              </p>
              <p>
                Capture cinematic detail, move between complex workflows
                instantly, and stay unplugged from morning until night.
              </p>
            </div>
          </div>
        )}
        {tabs === "specifications-panel" && <SpecificationsPanel />}
        {tabs === "shipping-panel" && <p>Shipping panel</p>}
        {tabs === "reviews-panel" && <p>Reviews panel</p>}
      </div>
    </section>
  );
}

export function SpecificationsPanel () {
  return (
    <div className="">
      {/* Thông số kỹ thuật (specifications-panel) */}
    </div>
  )
}
 