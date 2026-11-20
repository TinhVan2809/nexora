import Image from "next/image";
export default function Banner() {
  return (
    <div className="hidden sm:block relative bg-black">
      <div className="relative w-full h-150">
        <Image
          src={"share-en.png"}
          fill
          alt="banner image"
          className="object-contain w-full"
          loading="eager"
        />
      </div>
      <div className="absolute top-0 right-0 w-full h-full p-20">
        <div className="flex flex-col gap-3">
          <p className="color-primary-y text-xs underline -underline-offset-13">
            NEXORA PERFORMANCE SERIES
          </p>
          <p className="sm:text-6xl text-3xl flex flex-col text-white font-bold">
            Power your <span className="text-[#b13fe6]">next move.</span>
          </p>
          <p className="text-white">
            Engineered desktops. Elite components. Built for the way you
            compete.
          </p>
        </div>
        <div className="flex gap-4 mt-5 flex-col sm:flex-wrap">
          <button className="flex gap-2 justify-center items-center w-50 w-30 py-3 rounded-[60px] bg-[#b423ed] text-white text-sm transition-all duration-200 hover:bg-[#6e1aae]">
            Shop performance
          </button>
          <button className="w-50 py-3 rounded-[60px] bg-white text-black text-sm transition-all duration-200 hover:bg-stone-800 hover:text-white">
            Explore the Apex X7
          </button>
        </div>
      </div>
    </div>
  );
}
