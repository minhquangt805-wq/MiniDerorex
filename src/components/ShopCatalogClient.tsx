"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  Grid2x2,
  List,
  RotateCcw,
  SlidersHorizontal,
  Wand2,
  X,
} from "lucide-react";
import {
  OCCASIONS,
  SUPPLIERS,
  TOTAL_VARIANTS,
  VISIBLE_CATEGORIES,
  VISIBLE_PRODUCTS,
  YARN_COLORS,
  formatVND,
  getCategoryById,
  getColorById,
} from "@/data/catalog";
import type { Product } from "@/data/catalog";
import { getProductImagePriority } from "@/lib/productImages";
import { matchesProductSearch, normalizeProductSearch } from "@/lib/productSearch";
import { mergeCatalog } from "@/lib/catalogUpdates";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ModalDialog } from "./ModalDialog";
import { GoldenBrushFlourish } from "./GoldenBrushFlourish";

type SortKey = "bestseller" | "variants" | "price-asc" | "price-desc";
const ITEMS_PER_PAGE = 18;
const MAX_CATALOG_PRICE = 1900000;

export function ShopCatalogClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { wishlist } = useStore();

  const [products, setProducts] = useState<Product[]>(VISIBLE_PRODUCTS);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<string>("");
  const [selectedOccasion, setSelectedOccasion] = useState<string>("");
  const [onlyHighRes, setOnlyHighRes] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(MAX_CATALOG_PRICE);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [wishlistOnly, setWishlistOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortKey>("bestseller");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/catalog", { cache: "no-store" })
      .then((response) => response.ok ? response.json() : null)
      .then((data) => {
        if (cancelled || !data) return;
        setProducts(mergeCatalog(VISIBLE_PRODUCTS, data));
      })
      .catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const cat = searchParams.get("danh-muc") || searchParams.get("category");
    const q = searchParams.get("tim");
    const dip = searchParams.get("dip");
    const fav = searchParams.get("yeu-thich");

    setSelectedCategories(cat ? [cat] : []);
    setSearchQuery(q || "");
    setSelectedOccasion(dip || "");
    setWishlistOnly(fav === "1");
    setCurrentPage(1);
  }, [searchParams]);

  const syncCategoryUrl = (nextCategories: string[]) => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("category");
    if (nextCategories.length === 1) {
      params.set("danh-muc", nextCategories[0]);
    } else {
      params.delete("danh-muc");
    }
    const qs = params.toString();
    router.replace(qs ? `/san-pham?${qs}` : "/san-pham", { scroll: false });
  };

  const toggleCategory = (catId: string) => {
    setCurrentPage(1);
    const next = selectedCategories.includes(catId)
      ? selectedCategories.filter((item) => item !== catId)
      : [...selectedCategories, catId];
    setSelectedCategories(next);
    syncCategoryUrl(next);
  };

  const toggleItem = (
    list: string[],
    value: string,
    setter: (v: string[]) => void
  ) => {
    setCurrentPage(1);
    if (list.includes(value)) {
      setter(list.filter((item) => item !== value));
    } else {
      setter([...list, value]);
    }
  };

  const resetAllFilters = () => {
    setSelectedCategories([]);
    setSelectedColors([]);
    setSelectedSupplier("");
    setSelectedOccasion("");
    setOnlyHighRes(false);
    setMaxPrice(MAX_CATALOG_PRICE);
    setSearchQuery("");
    setWishlistOnly(false);
    setCurrentPage(1);
    if (searchParams.toString()) {
      router.replace("/san-pham", { scroll: false });
    }
  };

  const filteredProducts = useMemo(() => {
    const q = normalizeProductSearch(searchQuery);

    const list = products.filter((p) => {
      if (wishlistOnly && !wishlist.includes(p.id)) return false;
      if (onlyHighRes && getProductImagePriority(p) < 4) {
        return false;
      }
      if (
        selectedCategories.length > 0 &&
        !selectedCategories.includes(p.categoryId)
      ) {
        return false;
      }
      if (selectedSupplier && p.supplier !== selectedSupplier) return false;
      if (
        selectedColors.length > 0 &&
        !selectedColors.some((c) => p.colors.includes(c))
      ) {
        return false;
      }
      if (selectedOccasion && !p.occasions.includes(selectedOccasion)) {
        return false;
      }
      if (p.price > maxPrice) return false;
      return matchesProductSearch(p, q);
    });

    const sorted = [...list];
    if (sortBy === "bestseller") {
      sorted.sort((a, b) => {
        const ta = getProductImagePriority(a);
        const tb = getProductImagePriority(b);
        if (ta !== tb) return tb - ta;
        const na = a.nativeImageWidth ?? 0;
        const nb = b.nativeImageWidth ?? 0;
        if (na !== nb) return nb - na;
        if ((a.gallery?.length || 1) !== (b.gallery?.length || 1)) {
          return (b.gallery?.length || 1) - (a.gallery?.length || 1);
        }
        return b.soldCount - a.soldCount;
      });
    } else if (sortBy === "variants") {
      sorted.sort((a, b) => b.variants.length - a.variants.length);
    } else if (sortBy === "price-asc") {
      sorted.sort((a, b) => a.price - b.price);
    } else if (sortBy === "price-desc") {
      sorted.sort((a, b) => b.price - a.price);
    }
    return sorted;
  }, [
    wishlistOnly,
    wishlist,
    onlyHighRes,
    selectedCategories,
    selectedSupplier,
    selectedColors,
    selectedOccasion,
    maxPrice,
    searchQuery,
    sortBy,
    products,
  ]);

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProducts.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * ITEMS_PER_PAGE;
  const pageItems = filteredProducts.slice(startIdx, startIdx + ITEMS_PER_PAGE);

  const goToPage = (page: number) => {
    setCurrentPage(Math.max(1, Math.min(totalPages, page)));
    window.scrollTo({ top: 180, behavior: "smooth" });
  };

  const highResCount = useMemo(
    () =>
      products.filter((p) => getProductImagePriority(p) >= 4).length,
    [products]
  );

  const bouquetCount = useMemo(
    () => products.filter((p) => p.categoryId === "bouquet").length,
    [products]
  );
  const gradCount = useMemo(
    () => products.filter((p) => p.categoryId === "grad").length,
    [products]
  );

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedColors.length > 0 ||
    Boolean(selectedSupplier) ||
    Boolean(selectedOccasion) ||
    onlyHighRes ||
    maxPrice < MAX_CATALOG_PRICE ||
    Boolean(searchQuery.trim()) ||
    wishlistOnly;

  const activeCategoryTitle =
    selectedCategories.length === 1
      ? getCategoryById(selectedCategories[0])?.name
      : null;

  const FilterPanel = (
    <div className="space-y-4 text-[#5C164E]">
      {/* Search inside sidebar */}
      <div className="glass-card p-4">
        <label
          htmlFor="shop-search"
          className="text-xs font-bold uppercase tracking-[0.14em] text-[#5C164E]"
        >
          Tìm trong {products.length} mẫu DecoreX
        </label>
        <input
          id="shop-search"
          type="search"
          value={searchQuery}
          onChange={(e) => {
            setSearchQuery(e.target.value);
            setCurrentPage(1);
          }}
          placeholder="Tên hoa, mã DX-LND-001..."
          className="liquid-glass-input mt-2.5 !py-2 !text-xs"
        />
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#5C164E]">
          <input
            type="checkbox"
            checked={onlyHighRes}
            onChange={(e) => {
              setOnlyHighRes(e.target.checked);
              setCurrentPage(1);
            }}
            className="h-4 w-4 accent-[#5C164E]"
          />
          <span className="font-semibold">
            Chỉ hiện ảnh Studio HD &amp; nét cao ({highResCount})
          </span>
        </label>
      </div>

      {/* Active DecoreX Categories (all categories with valid product photos) */}
      <div className="glass-card p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5C164E]">
          Danh mục sản phẩm
        </h3>
        <div className="mt-3 space-y-1">
          {VISIBLE_CATEGORIES.map((cat) => {
            const count = products.filter(
              (p) => p.categoryId === cat.id
            ).length;
            const checked = selectedCategories.includes(cat.id);
            return (
              <label
                key={cat.id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-xl px-2 py-1.5 text-xs text-[#5C164E]/90 transition-colors hover:bg-white/35"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleCategory(cat.id)}
                    className="h-4 w-4 rounded accent-[#5C164E]"
                  />
                  <span className={checked ? "font-bold text-[#5C164E]" : ""}>
                    {cat.shortName}
                  </span>
                </span>
                <span className="text-[11px] font-medium text-[#5C164E]/70">
                  ({count})
                </span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="glass-card p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5C164E]">
            Khoảng giá
          </h3>
          <span className="text-xs font-bold text-[#5C164E]">
            ≤ {formatVND(maxPrice)}
          </span>
        </div>
        <input
          type="range"
          min={30000}
          max={MAX_CATALOG_PRICE}
          step={10000}
          value={maxPrice}
          onChange={(e) => {
            setMaxPrice(Number(e.target.value));
            setCurrentPage(1);
          }}
          aria-label="Lọc theo giá tối đa"
          className="mt-3 w-full accent-[#5C164E]"
        />
        <div className="mt-3 flex flex-wrap gap-1.5">
          {[
            { label: "Dưới 60k", value: 60000 },
            { label: "Dưới 150k", value: 150000 },
            { label: "Dưới 350k", value: 350000 },
            { label: "Tất cả", value: MAX_CATALOG_PRICE },
          ].map((preset) => (
            <button
              key={preset.label}
              type="button"
              onClick={() => {
                setMaxPrice(preset.value);
                setCurrentPage(1);
              }}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors ${
                maxPrice === preset.value
                  ? "border-[#5C164E] bg-[#5C164E] text-white"
                  : "border-white/60 bg-white/30 text-[#5C164E] hover:bg-white/55"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Yarn Colors */}
      <div className="glass-card p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5C164E]">
          Tone màu chủ đạo
        </h3>
        <div className="mt-3 flex flex-wrap gap-2">
          {YARN_COLORS.map((color) => {
            const active = selectedColors.includes(color.id);
            return (
              <button
                key={color.id}
                type="button"
                title={color.name}
                aria-label={color.name}
                aria-pressed={active}
                onClick={() =>
                  toggleItem(selectedColors, color.id, setSelectedColors)
                }
                className={`h-8 w-8 rounded-full border-2 transition-transform ${
                  active
                    ? "scale-110 border-[#5C164E] ring-2 ring-[#DFAA3B]"
                    : "border-white/80 hover:scale-105"
                }`}
                style={{ backgroundColor: color.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Gift Occasions */}
      <div className="glass-card p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5C164E]">
          Dịp tặng quà
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {OCCASIONS.map((occ) => {
            const active = selectedOccasion === occ;
            return (
              <button
                key={occ}
                type="button"
                onClick={() => {
                  setSelectedOccasion(active ? "" : occ);
                  setCurrentPage(1);
                }}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#5C164E] bg-[#5C164E] text-white"
                    : "border-white/60 bg-white/30 text-[#5C164E] hover:bg-white/55"
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </div>

      {/* Suppliers */}
      <div className="glass-card p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#5C164E]">
          Xưởng đối tác DecoreX
        </h3>
        <div className="mt-2.5 flex flex-wrap gap-1.5">
          {SUPPLIERS.map((sup) => {
            const active = selectedSupplier === sup;
            return (
              <button
                key={sup}
                type="button"
                onClick={() => {
                  setSelectedSupplier(active ? "" : sup);
                  setCurrentPage(1);
                }}
                className={`rounded-full border px-3 py-1 text-[11.5px] font-semibold transition-colors ${
                  active
                    ? "border-[#5C164E] bg-[#5C164E] text-white"
                    : "border-white/60 bg-white/30 text-[#5C164E] hover:bg-white/55"
                }`}
              >
                {sup}
              </button>
            );
          })}
        </div>
      </div>

      {hasActiveFilters && (
        <button
          type="button"
          onClick={resetAllFilters}
          className="liquid-glass-nav-pill flex w-full items-center justify-center gap-1.5 py-2.5 text-xs font-bold text-[#5C164E] hover:bg-white/60"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Xóa tất cả bộ lọc</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-[88px] pb-10 sm:px-6 lg:px-8">
      {/* Top Collection Liquid-Glass Banner */}
      <div className="glass-card relative overflow-hidden p-5 sm:p-7 lg:p-8">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="md:col-span-7">
            <span className="text-xs font-bold uppercase tracking-[0.2em] text-[#5C164E]/80">
              Kho mẫu chính hãng DecoreX
            </span>
            <h1 className="font-display mt-1.5 text-3xl font-bold italic text-[#5C164E] sm:text-5xl">
              {activeCategoryTitle ||
                `${products.length} Mẫu Hoa Len & Quà Tặng`}
            </h1>
            <GoldenBrushFlourish variant="under-left" />
            <p className="mt-2 text-sm leading-relaxed text-[#5C164E]/88">
              Đầy đủ{" "}
              <strong>{TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại</strong>{" "}
              giá xác nhận — hoặc ghé <strong>Xưởng Tự Mix Bó Hoa</strong> để tự
              chọn giấy gói và kéo thả từng nhành hoa thật theo đúng ý bạn!
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/tu-mix-hoa"
                className="btn-plum-solid inline-flex items-center gap-1.5 px-5 py-2.5 text-xs font-semibold"
              >
                <Wand2 className="h-3.5 w-3.5 text-[#DFAA3B]" />
                <span>Mở Xưởng Tự Mix Bó Hoa</span>
              </Link>
              <Link
                href="/san-pham?danh-muc=bouquet"
                className="rounded-xl border border-white/70 bg-white/40 px-4 py-2.5 text-xs font-semibold text-[#5C164E] transition-colors hover:bg-white/65"
              >
                Bó hoa len ({bouquetCount})
              </Link>
              <Link
                href="/san-pham?danh-muc=grad"
                className="rounded-xl border border-white/70 bg-white/40 px-4 py-2.5 text-xs font-semibold text-[#5C164E] transition-colors hover:bg-white/65"
              >
                Hoa tốt nghiệp ({gradCount})
              </Link>
            </div>
          </div>

          <div className="h-52 overflow-hidden rounded-[18px] border border-white/70 md:col-span-5 md:h-full">
            <img
              src="/images/hero/slide-1-tulip-bouquet.jpg"
              alt="Kho mẫu hoa len thủ công DecoreX"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Liquid-Glass Toolbar */}
      <div className="glass-card mt-5 flex flex-wrap items-center justify-between gap-3 px-4 py-3 text-[#5C164E]">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/70 bg-white/35 px-3.5 py-2 text-xs font-semibold text-[#5C164E] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            <span>Bộ lọc</span>
          </button>

          <div className="hidden items-center gap-1 rounded-xl border border-white/65 bg-white/25 p-1 sm:flex">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Xem dạng lưới"
              className={`rounded-lg p-1.5 ${
                viewMode === "grid"
                  ? "bg-[#5C164E] text-white"
                  : "text-[#5C164E]/75 hover:text-[#5C164E]"
              }`}
            >
              <Grid2x2 className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="Xem dạng danh sách"
              className={`rounded-lg p-1.5 ${
                viewMode === "list"
                  ? "bg-[#5C164E] text-white"
                  : "text-[#5C164E]/75 hover:text-[#5C164E]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-[#5C164E]/85">
            Hiển thị{" "}
            <strong className="text-[#5C164E]">
              {filteredProducts.length === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + ITEMS_PER_PAGE, filteredProducts.length)}
            </strong>{" "}
            trong <strong>{filteredProducts.length}</strong> sản phẩm
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs font-medium text-[#5C164E]/80">
            Sắp xếp:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortKey);
              setCurrentPage(1);
            }}
            className="liquid-glass-input !w-auto !py-1.5 !text-xs font-semibold"
          >
            <option value="bestseller">Bán chạy &amp; Ảnh thật</option>
            <option value="variants">Nhiều phân loại nhất</option>
            <option value="price-asc">Giá: Thấp đến cao</option>
            <option value="price-desc">Giá: Cao đến thấp</option>
          </select>
        </div>
      </div>

      {/* Active Filter Chips */}
      {hasActiveFilters && (
        <div className="mt-3.5 flex flex-wrap items-center gap-2">
          {wishlistOnly && (
            <button
              type="button"
              onClick={() => setWishlistOnly(false)}
              className="liquid-glass-nav-pill inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#5C164E]"
            >
              <span>Đang xem Yêu thích</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedCategories.map((cid) => (
            <button
              key={cid}
              type="button"
              onClick={() => toggleCategory(cid)}
              className="liquid-glass-nav-pill inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#5C164E]"
            >
              <span>{getCategoryById(cid)?.shortName}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
          {selectedColors.map((cid) => (
            <button
              key={cid}
              type="button"
              onClick={() => toggleItem(selectedColors, cid, setSelectedColors)}
              className="liquid-glass-nav-pill inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#5C164E]"
            >
              <span>Màu: {getColorById(cid)?.name}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
          {selectedSupplier && (
            <button
              type="button"
              onClick={() => setSelectedSupplier("")}
              className="liquid-glass-nav-pill inline-flex items-center gap-1 px-3 py-1 text-xs font-semibold text-[#5C164E]"
            >
              <span>{selectedSupplier}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs font-bold text-[#5C164E] underline underline-offset-4"
          >
            Xóa tất cả
          </button>
        </div>
      )}

      {/* Main 2-Column Catalog */}
      <div className="mt-6 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-9">
          {pageItems.length === 0 ? (
            <div className="glass-card px-6 py-16 text-center text-[#5C164E]">
              <p className="font-display text-3xl font-bold italic">
                Chưa tìm thấy sản phẩm phù hợp
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#5C164E]/80">
                Bạn thử bỏ bớt bộ lọc hoặc ghé Xưởng Tự Mix Bó Hoa để tự phối
                từng cành hoa len theo đúng sở thích nhé!
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="btn-plum-solid px-6 py-2.5 text-xs font-semibold"
                >
                  Xem lại toàn bộ {products.length} mẫu
                </button>
                <Link
                  href="/tu-mix-hoa"
                  className="rounded-xl border border-white/75 bg-white/40 px-6 py-2.5 text-xs font-semibold text-[#5C164E]"
                >
                  Mở Xưởng Tự Mix Hoa
                </Link>
              </div>
            </div>
          ) : (
            <>
              {viewMode === "grid" ? (
                <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
                  {pageItems.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      layout="grid"
                    />
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {pageItems.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      layout="list"
                    />
                  ))}
                </div>
              )}

              {/* Frosted Glass Pagination */}
              {totalPages > 1 && (
                <nav
                  aria-label="Phân trang sản phẩm"
                  className="mt-8 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => goToPage(safePage - 1)}
                    className="liquid-glass-nav-pill inline-flex h-10 items-center gap-1 px-4 text-xs font-semibold text-[#5C164E] disabled:opacity-40 hover:bg-white/55"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span>Trước</span>
                  </button>

                  {Array.from({ length: totalPages })
                    .map((_, i) => i + 1)
                    .filter(
                      (p) =>
                        p === 1 ||
                        p === totalPages ||
                        Math.abs(p - safePage) <= 2
                    )
                    .map((pageNum, idx, arr) => {
                      const prev = arr[idx - 1];
                      const showEllipsis = prev && pageNum - prev > 1;
                      return (
                        <React.Fragment key={pageNum}>
                          {showEllipsis && (
                            <span className="px-1 text-xs font-bold text-[#5C164E]/70">
                              ...
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => goToPage(pageNum)}
                            aria-current={
                              pageNum === safePage ? "page" : undefined
                            }
                            className={`h-10 min-w-10 rounded-full px-3 text-xs font-bold backdrop-blur-md transition-colors ${
                              pageNum === safePage
                                ? "bg-[#5C164E] text-white shadow-sm"
                                : "border border-white/60 bg-white/30 text-[#5C164E] hover:bg-white/55"
                            }`}
                          >
                            {pageNum}
                          </button>
                        </React.Fragment>
                      );
                    })}

                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => goToPage(safePage + 1)}
                    className="liquid-glass-nav-pill inline-flex h-10 items-center gap-1 px-4 text-xs font-semibold text-[#5C164E] disabled:opacity-40 hover:bg-white/55"
                  >
                    <span>Sau</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>

        {/* Desktop Glass Filter Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-[88px]">{FilterPanel}</div>
        </aside>
      </div>

      {/* Mobile Glass Filter Drawer */}
      <ModalDialog
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        ariaLabel="Bộ lọc sản phẩm DecoreX"
        variant="drawer-right"
      >
        <div className="flex h-full flex-col text-[#5C164E]">
          <div className="flex items-center justify-between border-b border-white/55 px-5 py-4">
            <h2 className="font-display text-2xl font-bold italic text-[#5C164E]">
              Bộ lọc DecoreX
            </h2>
            <button
              type="button"
              autoFocus
              onClick={() => setMobileFilterOpen(false)}
              aria-label="Đóng bộ lọc"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-white/45"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-4">{FilterPanel}</div>
          <div className="border-t border-white/55 bg-white/25 p-4">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="btn-plum-solid w-full py-3 text-xs font-semibold"
            >
              Xem {filteredProducts.length} sản phẩm
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
