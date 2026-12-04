"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Clock, Mail, MapPin, Phone } from "lucide-react";
import { CATEGORIES, PRODUCTS, SITE_CONFIG, TOTAL_VARIANTS } from "@/data/catalog";

function FooterYarnMark() {
  return (
    <svg viewBox="0 0 40 40" fill="none" aria-hidden="true" className="h-8 w-8">
      <circle cx="18.5" cy="20" r="12.5" stroke="#4A193C" strokeWidth="1.75" fill="#FBF6F0" />
      <path d="M9 13.5C14 14 21 19 26.5 27.5" stroke="#4A193C" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M7.5 18C13.5 18 20.5 23 23.5 31" stroke="#4A193C" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M12.5 9.2C17.5 11.5 24 16.5 29.5 22.5" stroke="#4A193C" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M27.2 11.8C22 14.2 15 19.5 10.5 28.2" stroke="#4A193C" strokeWidth="1.45" strokeLinecap="round" />
      <path d="M28.5 27.8C31.5 30.2 34.5 29.2 36.8 27.2" stroke="#DDA53E" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

export function Footer() {
  const pathname = usePathname();
  if (pathname === "/dang-nhap") {
    return null;
  }
  const isScenicRoute =
    pathname === "/dat-theo-yeu-cau" ||
    pathname === "/gio-hang" ||
    pathname === "/thanh-toan";

  return (
    <footer
      className={`${pathname === "/" ? "decorex-home-footer" : ""} ${
        isScenicRoute ? "mt-0" : "mt-20"
      } border-t border-[#EAE0D6] bg-[#F3EAE1] text-[#6A495F]`}
    >
      <div className="mx-auto max-w-[1280px] px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Column 1: Brand */}
          <div>
            <Link href="/" className="inline-flex items-center gap-2">
              <FooterYarnMark />
              <span className="font-display text-3xl font-bold text-[#4A193C]">
                DecoreX
              </span>
            </Link>
            <p className="mt-3 text-sm leading-relaxed text-[#6A495F]">
              Tiệm hoa len handmade, móc khóa len, hoa tốt nghiệp và quà tặng
              thủ công với <strong>{PRODUCTS.length} mẫu thiết kế</strong> cùng{" "}
              <strong>Xưởng Tự Mix Bó Hoa Thật</strong> độc quyền tại Việt Nam.
            </p>
            <div className="mt-5 flex flex-wrap gap-2">
              {["Facebook", "Instagram", "TikTok", "Shopee", "Zalo"].map(
                (social) => (
                  <a
                    key={social}
                    href={SITE_CONFIG.zalo}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-[5px] border border-[#DDD0C4] bg-[#FBF6F0] px-3 py-1 text-xs font-medium text-[#4A193C] transition-colors hover:border-[#4A193C] hover:bg-[#4A193C] hover:text-[#FBF6F0]"
                  >
                    {social}
                  </a>
                )
              )}
            </div>
          </div>

          {/* Column 2: Categories */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A193C]">
              Danh mục DecoreX
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              {CATEGORIES.slice(0, 6).map((cat) => (
                <li key={cat.id}>
                  <Link
                    href={`/san-pham?danh-muc=${cat.slug}`}
                    className="transition-colors hover:text-[#4A193C] hover:underline underline-offset-4"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Customer Support */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A193C]">
              Trải nghiệm &amp; Hỗ trợ
            </h3>
            <ul className="mt-4 space-y-2 text-sm">
              <li>
                <Link
                  href="/dat-theo-yeu-cau"
                  className="font-semibold text-[#7A3B63] transition-colors hover:text-[#4A193C] hover:underline underline-offset-4"
                >
                  Xưởng Tự Mix Bó Hoa ✨
                </Link>
              </li>
              <li>
                <Link
                  href="/goc-dan-moc/cach-ve-sinh-va-bao-quan-hoa-len-moc-khoa-len"
                  className="transition-colors hover:text-[#4A193C] hover:underline underline-offset-4"
                >
                  Cách vệ sinh &amp; bảo quản hoa len
                </Link>
              </li>
              <li>
                <Link
                  href="/cau-chuyen"
                  className="transition-colors hover:text-[#4A193C] hover:underline underline-offset-4"
                >
                  Câu chuyện thương hiệu DecoreX
                </Link>
              </li>
              <li>
                <Link
                  href="/gio-hang"
                  className="transition-colors hover:text-[#4A193C] hover:underline underline-offset-4"
                >
                  Kiểm tra giỏ hàng &amp; ưu đãi
                </Link>
              </li>
              <li>
                <Link
                  href="/lien-he"
                  className="transition-colors hover:text-[#4A193C] hover:underline underline-offset-4"
                >
                  Chính sách giao hàng &amp; đổi trả
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact & VN Payment */}
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-[#4A193C]">
              Liên hệ DecoreX
            </h3>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7A3B63]" />
                <span>{SITE_CONFIG.address}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#7A3B63]" />
                <span>{SITE_CONFIG.hotline}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#7A3B63]" />
                <span>{SITE_CONFIG.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="h-4 w-4 shrink-0 text-[#7A3B63]" />
                <span>{SITE_CONFIG.workingHours}</span>
              </li>
            </ul>

            <div className="mt-5">
              <p className="text-[11px] uppercase tracking-wider text-[#8F7484]">
                Thanh toán tiện lợi tại Việt Nam
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                <span className="rounded border border-[#DDD0C4] bg-[#FBF6F0] px-2.5 py-1 text-[11px] font-semibold text-[#4A193C]">
                  COD Kiểm hàng
                </span>
                <span className="rounded border border-[#DDD0C4] bg-[#FBF6F0] px-2.5 py-1 text-[11px] font-semibold text-[#4A193C]">
                  VietQR 24/7
                </span>
                <span className="rounded border border-[#DDD0C4] bg-[#FBF6F0] px-2.5 py-1 text-[11px] font-semibold text-[#4A193C]">
                  Ví MoMo
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-[#EAE0D6] pt-6 text-xs text-[#8F7484] sm:flex-row">
          <p>
            © {new Date().getFullYear()} DecoreX. Gửi nhau một nhành len — Hoa
            Len &amp; Quà Tặng Thủ Công Việt Nam.
          </p>
          <p>
            Đồng bộ {PRODUCTS.length} sản phẩm •{" "}
            {TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại xác nhận giá
          </p>
        </div>
      </div>
    </footer>
  );
}
