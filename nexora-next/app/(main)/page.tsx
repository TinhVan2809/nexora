import { Suspense } from "react";
import Banner from "@/components/main/Banner";
import FeaturedLogo from "@/components/main/FeaturedLogo";
import NewArrivals from "@/components/main/NewArrivals";
import BestSellers from "@/components/main/BestSellers";

export default function HomePage() {
  return (
    <>
      <Banner />
      <Suspense
        fallback={
          <section aria-busy="true" className="min-h-72 animate-pulse bg-neutral-50" />
        }
      >
        <NewArrivals />
        <BestSellers />
      </Suspense>
      <FeaturedLogo />
    </>
  );
}
