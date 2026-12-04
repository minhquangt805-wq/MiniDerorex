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
];

const FEATURED_SLUGS = [
  "moc-khoa-tho-bong-bang-len",
  "bo-tulip-len-phoi-hai-canh-hoa-nam-canh",
  "chau-tulip-len-va-dau-tay",
  "chau-huong-duong-moc-tay",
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

export function HomeFeaturedProducts() {
  const [activeTabId, setActiveTabId] = useState<string>("all");

  const activeTab =
    EDITORIAL_TABS.find((t) => t.id === activeTabId) || EDITORIAL_TABS[0];
  const categoryHref =
    activeTab.categoryIds?.length === 1
      ? `/san-pham?danh-muc=${activeTab.categoryIds[0]}`
      : "/san-pham";

  const displayedProducts = useMemo(() => {
    const withRealPhoto = PRODUCTS.filter((p) => p.hasRealImage).sort(
      rankShowcase
    );

    if (!activeTab.categoryIds) {
      const featured = FEATURED_SLUGS.flatMap((slug) => {
        const product = withRealPhoto.find((item) => item.slug === slug);
        return product ? [product] : [];
      });
      return [...featured, ...withRealPhoto.filter((item) => !featured.includes(item))].slice(0, 4);
    }

    const inCat = withRealPhoto.filter((p) =>
      activeTab.categoryIds!.includes(p.categoryId)
    );
    if (inCat.length >= 4) return inCat.slice(0, 4);
    return PRODUCTS.filter((p) =>
      activeTab.categoryIds!.includes(p.categoryId)
    )
      .sort(rankShowcase)
      .slice(0, 4);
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
      className="decorex-home-shelf liquid-glass-card mx-auto px-4 pb-4 pt-2 sm:px-6 lg:px-8 lg:pb-6"
    >
      <div className="flex items-end justify-between gap-4">
        <ul
          role="tablist"
          aria-label="Lọc nhanh nhóm sản phẩm DecoreX"
          className="editorial-tablist no-scrollbar min-w-0 flex-1 pb-0.5"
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
                  className={`block whitespace-nowrap pb-3 pt-1 font-display text-[18px] transition-colors focus:outline-none focus-visible:text-[#4A193C] focus-visible:underline sm:text-[20px] xl:text-[24px] ${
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
          href={categoryHref}
          className="hidden shrink-0 items-center gap-1.5 pb-3 text-[13.5px] font-medium text-[#6A495F] transition-colors hover:text-[#4A193C] md:inline-flex"
        >
          <span>Xem tất cả ({PRODUCTS.length})</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <div
        role="tabpanel"
        aria-labelledby={`home-tab-${activeTabId}`}
        className="grid grid-cols-2 gap-x-3 gap-y-5 sm:gap-x-5 md:grid-cols-4"
      >
        {displayedProducts.map((product) => (
          <ProductCard key={product.id} product={product} layout="featured" />
        ))}
      </div>

      <Link href={categoryHref} className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4B0E36] md:hidden">
        Xem tất cả
        <ArrowRight aria-hidden="true" className="size-4" />
      </Link>
    </section>
  );
}
