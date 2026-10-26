export default function FeaturedLogo() {
    const brands = [
        "Apple", "Xiaomi", "Samsung", "Asus", "Dell", "Acer", "Realme"
    ];

    return (
        <div className="relative overflow-hidden bg-stone-300/20 py-8">
            {/* Gradient fade ở 2 bên */}
            <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-linear-to-r from-slate-50 to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-linear-to-l from-slate-50 to-transparent" />
            
            <div className="flex animate-marquee whitespace-nowrap hover:pause">
                {/* Render brands 2 lần để tạo vòng lặp liền mạch */}
                {[...brands, ...brands].map((brand, index) => (
                    <span
                        key={index}
                        className="mx-8 inline-block text-2xl font-bold text-black/50 md:text-3xl lg:text-4xl"
                    >
                        {brand}
                    </span>
                ))}
            </div>
        </div>
    );
}