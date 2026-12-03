import type { Metadata } from "next";
import { Be_Vietnam_Pro, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { AuthProvider } from "@/context/AuthContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CartDrawer } from "@/components/CartDrawer";
import { QuickViewModal } from "@/components/QuickViewModal";
import { SearchModal } from "@/components/SearchModal";
import { Toast } from "@/components/Toast";
import { FormValidationBridge } from "@/components/FormValidationBridge";
import { SITE_CONFIG } from "@/data/catalog";

const cormorant = Cormorant_Garamond({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-be-vietnam",
  display: "swap",
});

export const metadata: Metadata = {
  title: `${SITE_CONFIG.brandName} — Hoa Len Thủ Công & Xưởng Tự Mix Bó Hoa`,
  description:
    "DecoreX: Đầy đủ 240 mẫu hoa len handmade & 2.807 phân loại, bó hoa tai thỏ Bunny, hoa hướng dương tốt nghiệp, móc khóa len, chậu hoa để bàn và Xưởng Tự Mix Bó Hoa Thật.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${cormorant.variable} ${beVietnam.variable}`}
    >
      <body className="min-h-dvh flex flex-col bg-[#FBF6F0] text-[#4A193C] antialiased">
        <AuthProvider>
          <StoreProvider>
            <FormValidationBridge />
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <CartDrawer />
            <QuickViewModal />
            <SearchModal />
            <Toast />
          </StoreProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
