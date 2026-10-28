import "./globals.css";
import { Providers } from "./providers";
import { DM_Sans, Manrope } from "next/font/google";

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope-family",
  display: "swap",
});

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi">
      <body className={`${dmSans.variable} ${manrope.variable} min-h-full`}>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
