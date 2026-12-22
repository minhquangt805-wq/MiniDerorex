"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import {
  SITE_CONFIG,
  TOTAL_VARIANTS,
  VISIBLE_CATEGORIES,
  VISIBLE_PRODUCTS,
} from "@/data/catalog";
import { DecoreXYarnMark } from "./Header";

export function Footer() {
  const pathname = usePathname();
  // Keep full-screen locked experiences completely clean
  if (
    pathname === "/dang-nhap" ||
    pathname === "/tu-mix-hoa" ||
    pathname === "/dat-theo-yeu-cau"
  ) {
    return null;
  }

  return (
    <footer className="relative z-10 mx-auto mt-10 w-full max-w-[1320px] px-4 pb-8 sm:px-6 lg:px-8">
      <div className="glass-card px-6 py-10 text-[#5C164E] sm:px-9 lg:py-12">
        <div className="grid gap-9 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <DecoreXYarnMark className="h-8 w-10" />
              <span className="font-display text-3xl font-bold text-[#5C164E]">
                DecoreX
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#5C164E]/85">
              Tiệm hoa len handmade, móc khóa len, hoa tốt nghiệp và quà tặng
              thủ công với <strong>{VISIBLE_PRODUCTS.length} mẫu thiết kế</strong> cùng{" "}
              <strong>Xưởng Tự Mix Bó Hoa Thật</strong> độc quyền tại Việt Nam.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {[
                { name: "Pinterest", href: "https://www.pinterest.com/decorexgiftsstudio/" },
                { name: "Zalo", href: SITE_CONFIG.zalo },
              ].map(({ name, href }) => (
                  <a
                    key={name}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-full border border-white/60 bg-white/30 px-3 py-1 text-xs font-semibold text-[#5C164E] backdrop-blur-sm transition-colors hover:bg-[#5C164E] hover:text-white"
                  >
                    {name}
                  </a>
              ))}
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C164E]">
              Danh mục DecoreX
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#5C164E]/85">
              {VISIBLE_CATEGORIES.map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/san-pham?danh-muc=${cat.slug}`}
                    className="transition-colors hover:text-[#5C164E] hover:underline underline-offset-4"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Support */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C164E]">
              Trải nghiệm &amp; Hỗ trợ
            </h3>
            <ul className="mt-4 space-y-2 text-sm text-[#5C164E]/85">
              <li>
                <Link
                  href="/tu-mix-hoa"
                  className="font-semibold text-[#5C164E] hover:underline underline-offset-4"
                >
                  Xưởng Tự Mix Bó Hoa ✨
                </Link>
              </li>
              <li>
                <Link
                  href="/goc-dan-moc"
                  className="hover:text-[#5C164E] hover:underline underline-offset-4"
                >
                  Góc đan móc &amp; mẹo bảo quản
                </Link>
              </li>
              <li>
                <Link
                  href="/cau-chuyen"
                  className="hover:text-[#5C164E] hover:underline underline-offset-4"
                >
                  Câu chuyện thương hiệu DecoreX
                </Link>
              </li>
              <li>
                <Link
                  href="/gio-hang"
                  className="hover:text-[#5C164E] hover:underline underline-offset-4"
                >
                  Kiểm tra giỏ hàng &amp; ưu đãi
                </Link>
              </li>
              <li>
                <Link
                  href="/lien-he"
                  className="hover:text-[#5C164E] hover:underline underline-offset-4"
                >
                  Liên hệ &amp; chính sách giao hàng
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & VN Payment */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-[0.16em] text-[#5C164E]">
              Liên hệ DecoreX
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#5C164E]/85">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5C164E]" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#5C164E]" />
                <a href={`tel:${SITE_CONFIG.hotline.replace(/\s/g, "")}`} className="hover:underline">
                  {SITE_CONFIG.hotline}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#5C164E]" />
                <a href={`mailto:${SITE_CONFIG.email}`} className="break-all hover:underline">
                  {SITE_CONFIG.email}
                </a>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#5C164E]" />
                <span>{SITE_CONFIG.workingHours}</span>
              </li>
            </ul>

            <div className="mt-4 flex flex-wrap gap-1.5">
              {["Tiền mặt khi nhận hàng", "Chuyển khoản VietQR"].map((pm) => (
                <span
                  key={pm}
                  className="rounded-full border border-white/60 bg-white/30 px-2.5 py-1 text-[11px] font-semibold text-[#5C164E]"
                >
                  {pm}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-white/55 pt-5 text-xs text-[#5C164E]/80 sm:flex-row">
          <p>
            © {new Date().getFullYear()} DecoreX. Gửi nhau một nhành len — Hoa
            Len &amp; Quà Tặng Thủ Công Việt Nam.
          </p>
          <p>
            Đồng bộ {VISIBLE_PRODUCTS.length} sản phẩm thật •{" "}
            {TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại xác nhận giá
          </p>
        </div>
      </div>
    </footer>
  );
}
