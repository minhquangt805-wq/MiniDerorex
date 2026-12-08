"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { VISIBLE_PRODUCTS, Product } from "@/data/catalog";
import { getProductImagePriority } from "@/lib/productImages";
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
  {
    id: "otherflower",
    label: "Hoa sáp & DIY",
    categoryIds: ["otherflower", "supplies"],
  },
];

function rankShowcase(a: Product, b: Product): number {
  const score = (p: Product) => {
    const tier = getProductImagePriority(p);
    if (tier === 0) return -1000;
    let s = tier * 2000;
    s += Math.min(400, (p.gallery?.length || 1) * 45);
    s += Math.min(200, p.soldCount);
    s += Math.min(80, p.variants.length * 4);
    return s;
  };
  return score(b) - score(a);
}

export function HomeFeaturedProducts() {
  const [activeTabId, setActiveTabId] = useState<string>("all");

  const availableTabs = useMemo(
    () =>
      EDITORIAL_TABS.filter(
        (tab) =>
          !tab.categoryIds ||
          VISIBLE_PRODUCTS.some((p) => tab.categoryIds!.includes(p.categoryId))
      ),
    []
  );

  const activeTab =
    availableTabs.find((t) => t.id === activeTabId) || availableTabs[0];

  const displayedProducts = useMemo(() => {
    const withRealPhoto = [...VISIBLE_PRODUCTS].sort(rankShowcase);

    if (!activeTab.categoryIds) {
      return withRealPhoto.slice(0, 8);
    }

    return withRealPhoto
      .filter((p) => activeTab.categoryIds!.includes(p.categoryId))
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
      className="mx-auto max-w-[1320px] px-4 py-10 sm:px-6 lg:px-8"
    >
      {/* Frosted Liquid-Glass Category Filter Strip */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 px-5 py-3">
        <ul
          role="tablist"
          aria-label="Lọc nhanh nhóm sản phẩm DecoreX"
          className="editorial-tablist no-scrollbar flex-1"
        >
          {availableTabs.map((tab) => {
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
                  className={`block whitespace-nowrap pb-2.5 pt-1 text-[14.5px] transition-colors sm:text-[15.5px] ${
                    isSelected
                      ? "font-bold text-[#5C164E]"
                      : "font-medium text-[#5C164E]/75 hover:text-[#5C164E]"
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
          className="hidden shrink-0 items-center gap-1.5 text-[13.5px] font-semibold text-[#5C164E] hover:underline md:inline-flex"
        >
          <span>Xem tất cả ({VISIBLE_PRODUCTS.length})</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {/* 4-Column Frosted Glass Product Grid */}
      <div
        role="tabpanel"
        aria-labelledby={`home-tab-${activeTabId}`}
        className="mt-6 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4"
      >
        {displayedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {/* Bottom View-All Glass CTA */}
      <div className="mt-8 flex justify-center">
        <Link
          href={
            activeTab.categoryIds && activeTab.categoryIds.length === 1
              ? `/san-pham?danh-muc=${activeTab.categoryIds[0]}`
              : "/san-pham"
          }
          className="liquid-glass-nav-pill inline-flex items-center gap-2.5 px-7 py-3 text-[14px] font-semibold text-[#5C164E] hover:bg-white/55"
        >
          <span>Khám phá trọn bộ {VISIBLE_PRODUCTS.length} mẫu hoa len</span>
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </section>
  );
}
