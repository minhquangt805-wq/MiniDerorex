"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import { CATEGORIES, PRODUCTS, SITE_CONFIG } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { ModalDialog } from "./ModalDialog";

/**
 * Artisanal Yarn Ball SVG mark in deep mulberry plum (#4B0E36)
 * with trailing yarn strand extending toward the DecoreX serif wordmark.
 */
export function DecoreXYarnMark({
  className = "h-8 w-10",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 46 36"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="16"
        cy="18"
        r="12.5"
        stroke="#4B0E36"
        strokeWidth="1.8"
        fill="rgba(255,250,253,0.55)"
      />
      <path
        d="M6.8 12.2C11.8 12.8 18.8 17.5 24 25.4"
        stroke="#4B0E36"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M5.2 16.8C11.2 16.8 18 21.4 21 29"
        stroke="#4B0E36"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M10.2 7.8C15.2 10 21.5 14.8 26.8 20.5"
        stroke="#4B0E36"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M24.8 10.2C19.6 12.5 12.8 17.8 8.2 26.2"
        stroke="#4B0E36"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M21 7C16.5 10.2 10.8 15.8 6.4 22.6"
        stroke="#4B0E36"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      {/* Trailing yarn tail leading gracefully toward DecoreX */}
      <path
        d="M25.6 25.8C29.8 29.2 36.2 27.6 43.5 27.8"
        stroke="#4B0E36"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface NavItem {
  href: string;
  label: string;
  matchPath: string;
  matchCategory?: string;
  isStoreRoot?: boolean;
}

const PRIMARY_NAV: NavItem[] = [
  {
    href: "/san-pham",
    label: "Cửa hàng",
    matchPath: "/san-pham",
    isStoreRoot: true,
  },
  {
    href: "/san-pham?danh-muc=key",
    label: "Móc khóa",
    matchPath: "/san-pham",
    matchCategory: "key",
  },
  {
    href: "/san-pham?danh-muc=bouquet",
    label: "Hoa len",
    matchPath: "/san-pham",
    matchCategory: "bouquet",
  },
  {
    href: "/san-pham?danh-muc=mini",
    label: "Đồ trang trí",
    matchPath: "/san-pham",
    matchCategory: "mini",
  },
  {
    href: "/dat-theo-yeu-cau",
    label: "Tự mix hoa",
    matchPath: "/dat-theo-yeu-cau",
  },
  {
    href: "/cau-chuyen",
    label: "Về DecoreX",
    matchPath: "/cau-chuyen",
  },
];

export function Header() {
  const pathname = usePathname();
  const [activeCat, setActiveCat] = useState<string | null>(null);
  const { cartCount, wishlist, openCart, openSearch, showToast } = useStore();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoginRoute = pathname === "/dang-nhap";
  const isScenicRoute =
    isLoginRoute ||
    pathname === "/dat-theo-yeu-cau" ||
    pathname === "/gio-hang" ||
    pathname === "/thanh-toan";

  const handleHeaderLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast("Đã đăng xuất tài khoản DecoreX");
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const params = new URLSearchParams(window.location.search);
    setActiveCat(params.get("danh-muc"));
  }, [pathname]);

  const isLinkCurrent = (item: NavItem) => {
    if (item.matchCategory) {
      return pathname === "/san-pham" && activeCat === item.matchCategory;
    }
    if (item.isStoreRoot) {
      return (
        pathname === "/" ||
        pathname === "/gio-hang" ||
        pathname === "/thanh-toan" ||
        (pathname.startsWith("/san-pham") &&
          !["key", "bouquet", "mini"].includes(activeCat || ""))
      );
    }
    return pathname.startsWith(item.matchPath);
  };

  // Minimalist logo-only top-left overlay on /dang-nhap (matches Reference Screen 2 100%)
  if (isLoginRoute) {
    return (
      <header className="pointer-events-none absolute inset-x-0 top-0 z-40">
        <div className="mx-auto flex h-[78px] max-w-[1320px] items-center justify-between px-5 sm:px-8 lg:px-12">
          <Link
            href="/"
            className="pointer-events-auto group inline-flex items-center gap-1.5 rounded-lg py-1 focus-visible:outline-2 focus-visible:outline-[#4B0E36]"
          >
            <DecoreXYarnMark className="h-8 w-10 shrink-0 transition-transform duration-300 group-hover:rotate-[-6deg]" />
            <span className="font-display text-[28px] font-bold leading-none tracking-tight text-[#4B0E36] sm:text-[31px]">
              DecoreX
            </span>
          </Link>
        </div>
      </header>
    );
  }

  return (
    <>
      <header
        className={
          isScenicRoute
            ? "absolute inset-x-0 top-0 z-40 bg-transparent"
            : "sticky top-0 z-40 border-b border-[#EAE0D6]/85 bg-[#FBF6F0]/90 backdrop-blur-md"
        }
      >
        <div className="mx-auto flex h-[76px] max-w-[1320px] items-center justify-between gap-3 px-4 sm:px-6 lg:px-10">
          {/* Left: Mobile Menu Button + Yarn Ball Logo + DecoreX Serif Wordmark */}
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileOpen}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/75 bg-white/55 text-[#4B0E36] backdrop-blur-md lg:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-lg py-1"
            >
              <DecoreXYarnMark className="h-8 w-10 shrink-0 transition-transform duration-300 group-hover:rotate-[-6deg]" />
              <span className="font-display text-[27px] font-bold leading-none tracking-tight text-[#4B0E36] sm:text-[30px]">
                DecoreX
              </span>
            </Link>
          </div>

          {/* Center: Signature Frosted Liquid-Glass Pill Navigation */}
          <nav
            aria-label="Điều hướng chính"
            className="liquid-glass-nav-pill hidden px-7 py-2.5 lg:block xl:px-9"
          >
            <ul className="flex items-center gap-6 xl:gap-8">
              {PRIMARY_NAV.map((item) => {
                const current = isLinkCurrent(item);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      className={`relative inline-block py-0.5 text-[14.5px] tracking-[-0.01em] transition-colors ${
                        current
                          ? "font-semibold text-[#4B0E36] after:absolute after:inset-x-0 after:-bottom-[5px] after:h-[2px] after:rounded-full after:bg-[#4B0E36]"
                          : "font-medium text-[#4B0E36]/85 hover:text-[#4B0E36]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right: Clean Thin-Stroke Mulberry Utility Icons */}
          <div className="flex items-center gap-1 sm:gap-1.5">
            <button
              type="button"
              onClick={openSearch}
              aria-label={`Tìm kiếm trong ${PRODUCTS.length} sản phẩm DecoreX`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45"
            >
              <Search strokeWidth={1.75} className="h-[21px] w-[21px]" />
            </button>

            {!isScenicRoute && wishlist.length > 0 && (
              <Link
                href="/san-pham?yeu-thich=1"
                aria-label={`Sản phẩm yêu thích (${wishlist.length})`}
                className="relative hidden h-10 w-10 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45 sm:inline-flex"
              >
                <Heart strokeWidth={1.75} className="h-[20px] w-[20px]" />
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#B65A42] px-1 text-[10px] font-semibold text-[#FFFDFB]">
                  {wishlist.length}
                </span>
              </Link>
            )}

            {/* Account / Role Icon */}
            {user ? (
              user.role === "admin" ? (
                <Link
                  href="/admin"
                  aria-label="Mở trang Quản trị Admin"
                  title={`Quản trị Admin (${user.email})`}
                  className={
                    isScenicRoute
                      ? "relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45"
                      : "inline-flex h-9 items-center gap-1.5 rounded-full bg-[#560D3D] px-3 text-[11.5px] font-semibold text-[#F6D58E] hover:bg-[#3E082B]"
                  }
                >
                  {isScenicRoute ? (
                    <>
                      <User strokeWidth={1.75} className="h-[21px] w-[21px]" />
                      <span
                        aria-hidden="true"
                        className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-white bg-[#E3AA38]"
                      />
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Admin</span>
                    </>
                  )}
                </Link>
              ) : (
                <Link
                  href="/tai-khoan"
                  aria-label={`Tài khoản ${user.name}`}
                  title={`Tài khoản ${user.name}`}
                  className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45"
                >
                  <User strokeWidth={1.75} className="h-[21px] w-[21px]" />
                  <span
                    aria-hidden="true"
                    className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-white bg-[#560D3D]"
                  />
                </Link>
              )
            ) : (
              <Link
                href="/dang-nhap"
                aria-label="Đăng nhập tài khoản DecoreX"
                title="Đăng nhập / Tạo tài khoản"
                className="inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45"
              >
                <User strokeWidth={1.75} className="h-[21px] w-[21px]" />
              </Link>
            )}

            <button
              type="button"
              onClick={openCart}
              aria-label={`Mở giỏ hàng (${cartCount} sản phẩm)`}
              className="relative inline-flex h-10 w-10 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/45"
            >
              <ShoppingBag strokeWidth={1.75} className="h-[21px] w-[21px]" />
              {cartCount > 0 && (
                <span className="absolute right-1 top-1 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#560D3D] px-1 text-[10px] font-semibold text-[#FFFDFB]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      <ModalDialog
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ariaLabel="Menu điều hướng di động DecoreX"
        variant="drawer-left"
      >
        <div className="flex h-full flex-col bg-[#FBF6F0]">
          <div className="flex items-center justify-between border-b border-[#EAE0D6] px-5 py-4">
            <div className="flex items-center gap-2">
              <DecoreXYarnMark className="h-7 w-9" />
              <span className="font-display text-2xl font-bold text-[#4B0E36]">
                DecoreX
              </span>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => setMobileOpen(false)}
              aria-label="Đóng menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#4B0E36] hover:bg-[#EFE6EB]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="mb-4 rounded-xl border border-[#EAE0D6] bg-[#FFFDFB] p-3.5">
              {user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#4B0E36]">
                        {user.name}
                      </p>
                      <p className="truncate text-[11px] text-[#8F7484]">
                        {user.email}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded px-2 py-0.5 text-[10px] font-bold uppercase ${
                        user.role === "admin"
                          ? "bg-[#560D3D] text-[#F6D58E]"
                          : "bg-[#F2EBF5] text-[#4B0E36]"
                      }`}
                    >
                      {user.role === "admin" ? "Admin" : "Khách hàng"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg bg-[#560D3D] px-3 py-1.5 text-[11px] font-semibold text-[#F6D58E]"
                      >
                        Quản trị Admin
                      </Link>
                    )}
                    <Link
                      href="/tai-khoan"
                      onClick={() => setMobileOpen(false)}
                      className="rounded-lg border border-[#DFD2C8] px-3 py-1.5 text-[11px] font-semibold text-[#4B0E36]"
                    >
                      Đơn hàng của tôi
                    </Link>
                    <button
                      type="button"
                      onClick={handleHeaderLogout}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
                    >
                      <LogOut className="h-3 w-3" />
                      <span>Đăng xuất</span>
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  href="/dang-nhap"
                  onClick={() => setMobileOpen(false)}
                  className="btn-plum-solid flex items-center justify-center gap-2 py-2.5 text-xs font-semibold"
                >
                  <User className="h-4 w-4" />
                  <span>Đăng nhập / Tạo tài khoản</span>
                </Link>
              )}
            </div>

            <nav aria-label="Điều hướng di động" className="flex flex-col gap-1">
              {PRIMARY_NAV.map((item) => {
                const current = isLinkCurrent(item);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={current ? "page" : undefined}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-lg px-3.5 py-2.5 text-sm font-medium ${
                      current
                        ? "bg-[#F2EBF5] font-semibold text-[#4B0E36]"
                        : "text-[#6A495F] hover:bg-[#F4ECE4] hover:text-[#4B0E36]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {item.href === "/dat-theo-yeu-cau" && (
                        <Sparkles className="h-3.5 w-3.5 text-[#E3AA38]" />
                      )}
                      {item.label}
                    </span>
                  </Link>
                );
              })}
              <Link
                href="/gio-hang"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#6A495F] hover:bg-[#F4ECE4] hover:text-[#4B0E36]"
              >
                Giỏ hàng ({cartCount})
              </Link>
              <Link
                href="/goc-dan-moc"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#6A495F] hover:bg-[#F4ECE4] hover:text-[#4B0E36]"
              >
                Góc đan móc
              </Link>
              <Link
                href="/lien-he"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg px-3.5 py-2.5 text-sm font-medium text-[#6A495F] hover:bg-[#F4ECE4] hover:text-[#4B0E36]"
              >
                Liên hệ
              </Link>
            </nav>

            <div className="mt-6 border-t border-[#EAE0D6] pt-5">
              <p className="mb-3 px-2 text-xs font-semibold uppercase tracking-widest text-[#8F7484]">
                Danh mục DecoreX ({PRODUCTS.length} mẫu)
              </p>
              <div className="flex flex-col gap-1">
                {CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/san-pham?danh-muc=${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-lg px-3 py-2 text-sm text-[#6A495F] hover:bg-[#F4ECE4] hover:text-[#4B0E36]"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-[#EAE0D6] bg-[#F4ECE4] p-5 text-xs text-[#6A495F]">
            <p className="font-semibold text-[#4B0E36]">
              Hotline / Zalo: {SITE_CONFIG.hotline}
            </p>
            <p className="mt-1">{SITE_CONFIG.workingHours}</p>
            <p className="mt-1 text-[#7A3B63]">
              Freeship đơn từ 299.000đ • Mã giảm 10%: DECOREX10
            </p>
          </div>
        </div>
      </ModalDialog>
    </>
  );
}
