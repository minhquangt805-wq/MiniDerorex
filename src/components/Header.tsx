"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  LogOut,
  Menu,
  Search,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from "lucide-react";
import {
  SITE_CONFIG,
  VISIBLE_CATEGORIES,
  VISIBLE_PRODUCTS,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";
import { ModalDialog } from "./ModalDialog";

/**
 * Artisanal Yarn Ball SVG mark in locked primary plum (#5C164E)
 * with trailing yarn tail flowing into the Playfair Display "DecoreX" wordmark.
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
        stroke="#5C164E"
        strokeWidth="1.8"
        fill="rgba(255,255,255,0.45)"
      />
      <path
        d="M6.8 12.2C11.8 12.8 18.8 17.5 24 25.4"
        stroke="#5C164E"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M5.2 16.8C11.2 16.8 18 21.4 21 29"
        stroke="#5C164E"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M10.2 7.8C15.2 10 21.5 14.8 26.8 20.5"
        stroke="#5C164E"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M24.8 10.2C19.6 12.5 12.8 17.8 8.2 26.2"
        stroke="#5C164E"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M21 7C16.5 10.2 10.8 15.8 6.4 22.6"
        stroke="#5C164E"
        strokeWidth="1.45"
        strokeLinecap="round"
      />
      <path
        d="M25.6 25.8C29.8 29.2 36.2 27.6 43.5 27.8"
        stroke="#5C164E"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface NavItem {
  href: string;
  label: string;
  matchPaths: string[];
  matchCategory?: string;
  isStoreRoot?: boolean;
}

const PRIMARY_NAV: NavItem[] = [
  {
    href: "/san-pham",
    label: "Cửa hàng",
    matchPaths: ["/san-pham"],
    isStoreRoot: true,
  },
  {
    href: "/san-pham?danh-muc=key",
    label: "Móc khóa",
    matchPaths: ["/san-pham"],
    matchCategory: "key",
  },
  {
    href: "/san-pham?danh-muc=bouquet",
    label: "Hoa len",
    matchPaths: ["/san-pham"],
    matchCategory: "bouquet",
  },
  {
    href: "/san-pham?danh-muc=mini",
    label: "Đồ trang trí",
    matchPaths: ["/san-pham"],
    matchCategory: "mini",
  },
  {
    href: "/tu-mix-hoa",
    label: "Tự mix hoa",
    matchPaths: ["/tu-mix-hoa", "/dat-theo-yeu-cau"],
  },
  {
    href: "/cau-chuyen",
    label: "Về DecoreX",
    matchPaths: ["/cau-chuyen", "/goc-dan-moc", "/lien-he"],
  },
];

interface IndicatorRect {
  left: number;
  width: number;
  visible: boolean;
  ready: boolean;
}

function HeaderFallback() {
  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-transparent">
      <div className="mx-auto flex h-[74px] max-w-[1360px] items-center justify-between gap-2 px-3 sm:px-5 md:px-6 lg:px-9">
        <div className="pointer-events-auto flex shrink-0 items-center gap-2">
          <Link
            href="/"
            className="group inline-flex items-center gap-1.5 rounded-lg py-1"
          >
            <DecoreXYarnMark className="h-7 w-9 shrink-0 lg:h-8 lg:w-10" />
            <span className="font-display text-[22px] font-bold leading-none tracking-tight text-[#5C164E] md:text-[24px] lg:text-[29px]">
              DecoreX
            </span>
          </Link>
        </div>

        <nav
          aria-label="Điều hướng chính"
          className="liquid-glass-nav-pill pointer-events-auto hidden md:block md:px-4 md:py-2 lg:px-7 lg:py-2.5 xl:px-9"
        >
          <ul className="relative flex items-center whitespace-nowrap md:gap-3.5 lg:gap-6 xl:gap-8">
            {PRIMARY_NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="relative inline-block py-0.5 font-medium tracking-[-0.01em] text-[#5C164E]/80 md:text-[13px] lg:text-[14.5px]"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div className="pointer-events-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
          <span className="inline-flex h-9 w-9 lg:h-10 lg:w-10" />
          <span className="inline-flex h-9 w-9 lg:h-10 lg:w-10" />
          <span className="inline-flex h-9 w-9 lg:h-10 lg:w-10" />
        </div>
      </div>
    </header>
  );
}

function HeaderContent() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const activeCat =
    searchParams.get("danh-muc") || searchParams.get("category") || null;

  const { cartCount, openCart, openSearch, showToast } = useStore();
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navListRef = useRef<HTMLUListElement | null>(null);
  const linkRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const hasMeasuredRef = useRef(false);
  const [indicator, setIndicator] = useState<IndicatorRect>({
    left: 0,
    width: 0,
    visible: false,
    ready: false,
  });

  const isLoginRoute = pathname === "/dang-nhap";

  const handleHeaderLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast("Đã đăng xuất tài khoản DecoreX");
  };

  const isLinkCurrent = useCallback(
    (item: NavItem) => {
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
      return item.matchPaths.some((p) => pathname.startsWith(p));
    },
    [pathname, activeCat]
  );

  const activeIndex = PRIMARY_NAV.findIndex((item) => isLinkCurrent(item));

  const updateIndicator = useCallback(() => {
    const listEl = navListRef.current;
    const activeEl = activeIndex >= 0 ? linkRefs.current[activeIndex] : null;
    if (!listEl || !activeEl) {
      setIndicator((prev) =>
        prev.visible ? { ...prev, visible: false } : prev
      );
      return;
    }

    const listRect = listEl.getBoundingClientRect();
    const linkRect = activeEl.getBoundingClientRect();
    if (linkRect.width === 0) return;

    const nextLeft = Math.round((linkRect.left - listRect.left) * 10) / 10;
    const nextWidth = Math.round(linkRect.width * 10) / 10;
    const alreadyMeasured = hasMeasuredRef.current;

    setIndicator({
      left: nextLeft,
      width: nextWidth,
      visible: true,
      ready: alreadyMeasured,
    });

    if (!alreadyMeasured) {
      hasMeasuredRef.current = true;
      requestAnimationFrame(() => {
        setIndicator((prev) => (prev.ready ? prev : { ...prev, ready: true }));
      });
    }
  }, [activeIndex]);

  useLayoutEffect(() => {
    if (isLoginRoute) return;
    updateIndicator();
  }, [isLoginRoute, updateIndicator]);

  useEffect(() => {
    if (isLoginRoute) return;

    const listEl = navListRef.current;
    const onResize = () => updateIndicator();
    window.addEventListener("resize", onResize);

    let observer: ResizeObserver | null = null;
    if (listEl && typeof ResizeObserver !== "undefined") {
      observer = new ResizeObserver(onResize);
      observer.observe(listEl);
    }

    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(onResize).catch(() => {});
    }

    return () => {
      window.removeEventListener("resize", onResize);
      observer?.disconnect();
    };
  }, [isLoginRoute, updateIndicator]);

  // Reference Screen 2 (/dang-nhap): minimal logo-only top-left mark
  if (isLoginRoute) {
    return (
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40">
        <div className="mx-auto flex h-[74px] max-w-[1360px] items-center justify-between px-4 sm:px-8 lg:px-10">
          <Link
            href="/"
            className="pointer-events-auto group inline-flex items-center gap-1.5 rounded-lg py-1"
          >
            <DecoreXYarnMark className="h-8 w-10 shrink-0 transition-transform duration-300 group-hover:rotate-[-6deg]" />
            <span className="font-display text-[27px] font-bold leading-none tracking-tight text-[#5C164E] sm:text-[30px]">
              DecoreX
            </span>
          </Link>
        </div>
      </header>
    );
  }

  return (
    <>
      {/* Transparent Floating Top Bar across ALL routes (Full Horizontal Pill Menu from md: 768px+) */}
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 bg-transparent">
        <div className="mx-auto flex h-[74px] max-w-[1360px] items-center justify-between gap-2 px-3 sm:px-5 md:px-6 lg:px-9">
          {/* Left: Mobile Trigger (< 768px ONLY) + Yarn Logo + DecoreX */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu điều hướng"
              aria-expanded={mobileOpen}
              className="liquid-glass-nav-pill inline-flex h-9 w-9 items-center justify-center text-[#5C164E] md:hidden"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="group inline-flex items-center gap-1.5 rounded-lg py-1"
            >
              <DecoreXYarnMark className="h-7 w-9 shrink-0 transition-transform duration-300 group-hover:rotate-[-6deg] lg:h-8 lg:w-10" />
              <span className="font-display text-[22px] font-bold leading-none tracking-tight text-[#5C164E] md:text-[24px] lg:text-[29px]">
                DecoreX
              </span>
            </Link>
          </div>

          {/* Center: Signature Rounded Frosted-Glass Pill Menu (Visible from md: 768px+) */}
          <nav
            aria-label="Điều hướng chính"
            className="liquid-glass-nav-pill pointer-events-auto hidden md:block md:px-4 md:py-2 lg:px-7 lg:py-2.5 xl:px-9"
          >
            <ul
              ref={navListRef}
              className="relative flex items-center whitespace-nowrap md:gap-3.5 lg:gap-6 xl:gap-8"
            >
              {PRIMARY_NAV.map((item, idx) => {
                const current = idx === activeIndex;
                return (
                  <li key={item.href}>
                    <Link
                      ref={(el) => {
                        linkRefs.current[idx] = el;
                      }}
                      href={item.href}
                      aria-current={current ? "page" : undefined}
                      className={`relative inline-block py-0.5 tracking-[-0.01em] transition-colors duration-200 md:text-[13px] lg:text-[14.5px] ${
                        current
                          ? "font-semibold text-[#5C164E]"
                          : "font-medium text-[#5C164E]/75 hover:text-[#5C164E]"
                      }`}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}

              {/* Smooth Sliding Active Underline Indicator */}
              <span
                aria-hidden="true"
                data-nav-indicator="true"
                className={`pointer-events-none absolute -bottom-[5px] left-0 h-[2.5px] rounded-full bg-[#5C164E] shadow-[0_1px_6px_rgba(92,22,78,0.28)] motion-reduce:transition-none ${
                  indicator.ready
                    ? "transition-[transform,width,opacity] duration-300 ease-out"
                    : "transition-opacity duration-200"
                }`}
                style={{
                  transform: `translate3d(${indicator.left}px, 0, 0)`,
                  width: `${indicator.width}px`,
                  opacity: indicator.visible ? 1 : 0,
                }}
              />
            </ul>
          </nav>

          {/* Right: Clean Thin-Stroke Mulberry Utility Icons */}
          <div className="pointer-events-auto flex shrink-0 items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={openSearch}
              aria-label={`Tìm kiếm trong ${VISIBLE_PRODUCTS.length} sản phẩm DecoreX`}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/40 lg:h-10 lg:w-10"
            >
              <Search strokeWidth={1.75} className="h-[19px] w-[19px] lg:h-[21px] lg:w-[21px]" />
            </button>

            <Link
              href={
                user
                  ? user.role === "admin"
                    ? "/admin"
                    : user.role === "supplier"
                      ? "/nha-cung-cap"
                      : "/tai-khoan"
                  : "/dang-nhap"
              }
              aria-label={
                user
                  ? user.role === "admin"
                    ? "Mở trang Quản trị Admin"
                    : user.role === "supplier"
                      ? `Khu nhà cung cấp ${user.name}`
                      : `Tài khoản ${user.name}`
                  : "Đăng nhập tài khoản DecoreX"
              }
              title={
                user
                  ? `${user.name} (${user.role === "admin" ? "Admin" : user.role === "supplier" ? "Nhà cung cấp" : "Khách hàng"})`
                  : "Đăng nhập / Tạo tài khoản"
              }
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/40 lg:h-10 lg:w-10"
            >
              <User strokeWidth={1.75} className="h-[19px] w-[19px] lg:h-[21px] lg:w-[21px]" />
              {user && (
                <span
                  aria-hidden="true"
                  className={`absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full border border-white ${
                    user.role === "customer" ? "bg-[#5C164E]" : "bg-[#DFAA3B]"
                  }`}
                />
              )}
            </Link>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Mở giỏ hàng (${cartCount} sản phẩm)`}
              className="relative inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/40 lg:h-10 lg:w-10"
            >
              <ShoppingBag strokeWidth={1.75} className="h-[19px] w-[19px] lg:h-[21px] lg:w-[21px]" />
              {cartCount > 0 && (
                <span className="absolute right-0.5 top-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#5C164E] px-1 text-[10px] font-semibold text-[#FFFDFB]">
                  {cartCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Frosted Liquid-Glass Mobile Drawer (< 768px only) */}
      <ModalDialog
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        ariaLabel="Menu điều hướng di động DecoreX"
        variant="drawer-left"
      >
        <div className="flex h-full flex-col text-[#5C164E]">
          <div className="flex items-center justify-between border-b border-white/55 px-5 py-4">
            <div className="flex items-center gap-2">
              <DecoreXYarnMark className="h-7 w-9" />
              <span className="font-display text-2xl font-bold text-[#5C164E]">
                DecoreX
              </span>
            </div>
            <button
              type="button"
              autoFocus
              onClick={() => setMobileOpen(false)}
              aria-label="Đóng menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/45"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-5 py-4">
            <div className="liquid-glass-subcard mb-4 p-3.5">
              {user ? (
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-[#5C164E]">
                        {user.name}
                      </p>
                      <p className="truncate text-[11px] text-[#5C164E]/75">
                        {user.email}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                        user.role !== "customer"
                          ? "bg-[#5C164E] text-[#F7D788]"
                          : "bg-white/60 text-[#5C164E]"
                      }`}
                    >
                      {user.role === "admin" ? "Admin" : user.role === "supplier" ? "Nhà cung cấp" : "Khách hàng"}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {user.role === "admin" && (
                      <Link
                        href="/admin"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg bg-[#5C164E] px-3 py-1.5 text-[11px] font-semibold text-[#F7D788]"
                      >
                        Quản trị Admin
                      </Link>
                    )}
                    {user.role === "supplier" ? (
                      <Link
                        href="/nha-cung-cap"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg bg-[#5C164E] px-3 py-1.5 text-[11px] font-semibold text-[#F7D788]"
                      >
                        Khu nhà cung cấp
                      </Link>
                    ) : user.role === "customer" ? (
                      <Link
                        href="/tai-khoan"
                        onClick={() => setMobileOpen(false)}
                        className="rounded-lg border border-white/65 bg-white/40 px-3 py-1.5 text-[11px] font-semibold text-[#5C164E]"
                      >
                        Đơn hàng của tôi
                      </Link>
                    ) : null}
                    <button
                      type="button"
                      onClick={handleHeaderLogout}
                      className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-[#991B1B] hover:bg-white/50"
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
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      current
                        ? "border border-white/75 bg-white/50 font-semibold text-[#5C164E]"
                        : "text-[#5C164E]/85 hover:bg-white/35 hover:text-[#5C164E]"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2">
                      {item.href === "/tu-mix-hoa" && (
                        <Sparkles className="h-3.5 w-3.5 text-[#DFAA3B]" />
                      )}
                      {item.label}
                    </span>
                  </Link>
                );
              })}
              <Link
                href="/gio-hang"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5C164E]/85 hover:bg-white/35"
              >
                Giỏ hàng ({cartCount})
              </Link>
              <Link
                href="/goc-dan-moc"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5C164E]/85 hover:bg-white/35"
              >
                Góc đan móc
              </Link>
              <Link
                href="/lien-he"
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-[#5C164E]/85 hover:bg-white/35"
              >
                Liên hệ
              </Link>
            </nav>

            <div className="mt-5 border-t border-white/55 pt-4">
              <p className="mb-2.5 px-2 text-xs font-semibold uppercase tracking-widest text-[#5C164E]/75">
                Danh mục ({VISIBLE_PRODUCTS.length} sản phẩm)
              </p>
              <div className="flex flex-col gap-1">
                {VISIBLE_CATEGORIES.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/san-pham?danh-muc=${cat.slug}`}
                    onClick={() => setMobileOpen(false)}
                    className="rounded-xl px-3 py-2 text-sm text-[#5C164E]/85 hover:bg-white/35"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </div>

          <div className="border-t border-white/55 bg-white/25 p-4 text-xs text-[#5C164E]">
            <p className="font-semibold">Hotline / Zalo: {SITE_CONFIG.hotline}</p>
            <p className="mt-0.5 text-[#5C164E]/80">{SITE_CONFIG.workingHours}</p>
          </div>
        </div>
      </ModalDialog>
    </>
  );
}

export function Header() {
  return (
    <Suspense fallback={<HeaderFallback />}>
      <HeaderContent />
    </Suspense>
  );
}
