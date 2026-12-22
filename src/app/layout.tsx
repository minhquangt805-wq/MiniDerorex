import type { Metadata } from "next";
import { Lora, Playfair_Display } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { AuthProvider } from "@/context/AuthContext";
import { DynamicBackground } from "@/components/DynamicBackground";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { LazyGlobalOverlays } from "@/components/LazyGlobalOverlays";
import { Toast } from "@/components/Toast";
import { FormValidationBridge } from "@/components/FormValidationBridge";
import { VisitorTracker } from "@/components/VisitorTracker";
import { SITE_CONFIG, TOTAL_VARIANTS, VISIBLE_PRODUCTS } from "@/data/catalog";
import { SITE_URL } from "@/lib/siteUrl";

const playfair = Playfair_Display({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: SITE_URL,
  title: `${SITE_CONFIG.brandName} — Hoa Len Thủ Công & Xưởng Tự Mix Bó Hoa`,
  description: `DecoreX: Đầy đủ ${VISIBLE_PRODUCTS.length} mẫu hoa len handmade & ${TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại, bó hoa tai thỏ Bunny, hoa hướng dương tốt nghiệp, móc khóa len, chậu hoa để bàn và Xưởng Tự Mix Bó Hoa Thật.`,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${playfair.variable} ${lora.variable}`}
    >
      <body className="min-h-dvh flex flex-col bg-transparent text-[#5C164E] antialiased">
        <AuthProvider>
          <StoreProvider>
            <DynamicBackground />
            <FormValidationBridge />
            <VisitorTracker />
            <Header />
            <main className="relative z-10 flex-1">{children}</main>
            <Footer />
            <LazyGlobalOverlays />
            <Toast />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
