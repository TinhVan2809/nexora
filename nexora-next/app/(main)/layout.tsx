import Footer from "@/components/main/Footer";
import Header from "@/components/main/Header";

export default function MainLayout({ children }: LayoutProps<"/">) {  
  return (
    <div
    >
      <Header />
      <main className="">{children}</main>
      <Footer />
    </div>
  );
}
