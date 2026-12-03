"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PRODUCTS, Product } from "@/data/catalog";
import { ProductCard } from "./ProductCard";

interface EditorialTab {
  id: string;
  label: string;
  categoryIds: string[] | null;
}

const EDITORIAL_TABS: EditorialTab[] = [
  { id: "all", label: "Tất cả", categoryIds: null },
  { id: "key", label: "Móc khóa", categoryIds: ["key"] },
  { id: "bouquet", label: "Hoa len", categoryIds: ["bouquet", "grad"] },
  { id: "mini", label: "Đồ trang trí", categoryIds: ["mini", "plush"] },
  { id: "gifts", label: "Set quà tặng", categoryIds: ["gifts"] },
  { id: "otherflower", label: "Hoa sáp & DIY", categoryIds: ["otherflower", "supplies"] },
];

function rankShowcase(a: Product, b: Product): number {
  const score = (p: Product) => {
    let s = 0;
    if (!p.hasRealImage || p.imageQuality === "missing") return -1000;
    if (p.imageQuality === "hd") s += 5000;
    else if (p.imageQuality === "high") s += 3500;
    else if (p.imageQuality === "enhanced") s += 2400;
    else s += 1000;
    s += Math.min(400, (p.gallery?.length || 1) * 45);
    s += Math.min(200, p.soldCount);
    s += Math.min(80, p.variants.length * 4);
    return s;
  };
  return score(b) - score(a);
}

/**
 * Gallery-style Editorial Product Showcase immediately below the Sunlit Hero:
 * - Single-row underline tabs using CSS Anchor Positioning sliding mulberry underline
 * - Clean borderless 4-column product cards on warm ivory canvas
 */
export function HomeFeaturedProducts() {
  const [activeTabId, setActiveTabId] = useState<string>("all");

  const activeTab =
    EDITORIAL_TABS.find((t) => t.id === activeTabId) || EDITORIAL_TABS[0];

  const displayedProducts = useMemo(() => {
    const withRealPhoto = PRODUCTS.filter((p) => p.hasRealImage).sort(
      rankShowcase
    );

    if (!activeTab.categoryIds) {
      // Showcase our cleanest native-HD studio crochet photos first across categories
      return withRealPhoto.slice(0, 8);
    }

    const inCat = withRealPhoto.filter((p) =>
      activeTab.categoryIds!.includes(p.categoryId)
    );
    if (inCat.length >= 4) return inCat.slice(0, 8);
    return PRODUCTS.filter((p) =>
      activeTab.categoryIds!.includes(p.categoryId)
    )
      .sort(rankShowcase)
      .slice(0, 8);
  }, [activeTab]);

  const handleSelectTab = (
    tabId: string,
    e: React.MouseEvent<HTMLButtonElement>
  ) => {
    setActiveTabId(tabId);
    e.currentTarget.scrollIntoView({
      block: "nearest",
      inline: "nearest",
      behavior: "smooth",
    });
  };

  return (
    <section
      aria-label="Danh mục sản phẩm nổi bật DecoreX"
      className="mx-auto max-w-[1280px] px-4 pb-14 pt-6 sm:px-6 lg:px-8 lg:pb-16 lg:pt-8"
    >
      {/* Clean Single-Row Underline Tabs (matching reference aesthetic + anchor positioning underline) */}
      <div className="flex items-end justify-between gap-4">
        <ul
          role="tablist"
          aria-label="Lọc nhanh nhóm sản phẩm DecoreX"
          className="editorial-tablist no-scrollbar flex-1 pb-0.5"
        >
          {EDITORIAL_TABS.map((tab) => {
            const isSelected = tab.id === activeTabId;
            return (
              <li
                key={tab.id}
                role="presentation"
                className={isSelected ? "is-active" : undefined}
              >
                <button
                  type="button"
                  role="tab"
                  id={`home-tab-${tab.id}`}
                  aria-selected={isSelected}
                  onClick={(e) => handleSelectTab(tab.id, e)}
                  className={`block whitespace-nowrap pb-3 pt-1 text-[15px] transition-colors focus:outline-none focus-visible:text-[#4A193C] focus-visible:underline sm:text-[15.5px] ${
                    isSelected
                      ? "font-semibold text-[#4A193C]"
                      : "font-medium text-[#7D5E73] hover:text-[#4A193C]"
                  }`}
                >
                  {tab.label}
                </button>
              </li>
            );
          })}
        </ul>

        <Link
          href={
            activeTab.categoryIds && activeTab.categoryIds.length === 1
              ? `/san-pham?danh-muc=${activeTab.categoryIds[0]}`
              : "/san-pham"
          }
          className="hidden shrink-0 items-center gap-1.5 pb-3 text-[13.5px] font-medium text-[#6A495F] transition-colors hover:text-[#4A193C] md:inline-flex"
        >
          <span>Xem tất cả ({PRODUCTS.length})</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* Borderless 4-Column Gallery Product Grid */}
      <div
        role="tabpanel"
        aria-labelledby={`home-tab-${activeTabId}`}
        className="mt-7 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-x-6 lg:grid-cols-4"
      >
        {displayedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Bottom View-All Link */}
      <div className="mt-10 flex justify-center">
        <Link
          href={
            activeTab.categoryIds && activeTab.categoryIds.length === 1
              ? `/san-pham?danh-muc=${activeTab.categoryIds[0]}`
              : "/san-pham"
          }
          className="inline-flex items-center gap-2.5 rounded-[5px] border border-[#4A193C] px-7 py-3 text-[13.5px] font-semibold text-[#4A193C] transition-colors hover:bg-[#4A193C] hover:text-[#FBF6F0]"
        >
          <span>Khám phá trọn bộ {PRODUCTS.length} mẫu hoa len</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
