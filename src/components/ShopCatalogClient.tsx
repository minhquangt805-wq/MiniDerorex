"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  CATEGORIES,
  OCCASIONS,
  PRODUCTS,
  SUPPLIERS,
  TOTAL_VARIANTS,
  YARN_COLORS,
  formatVND,
  getCategoryById,
  getColorById,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ModalDialog } from "./ModalDialog";

type SortKey = "bestseller" | "variants" | "price-asc" | "price-desc";
const ITEMS_PER_PAGE = 18;
const MAX_CATALOG_PRICE = 1900000;

export function ShopCatalogClient() {
  const searchParams = useSearchParams();
  const { wishlist } = useStore();

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedColors, setSelectedColors] = useState<string[]>([]);
  const [selectedSupplier, setSelectedSupplier] = useState<string>("");
  const [selectedOccasion, setSelectedOccasion] = useState<string>("");
  const [onlyRealImages, setOnlyRealImages] = useState<boolean>(false);
  const [onlyHighRes, setOnlyHighRes] = useState<boolean>(false);
  const [maxPrice, setMaxPrice] = useState<number>(MAX_CATALOG_PRICE);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [wishlistOnly, setWishlistOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<SortKey>("bestseller");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);

  useEffect(() => {
    const cat = searchParams.get("danh-muc");
    const q = searchParams.get("tim");
    const dip = searchParams.get("dip");
    const fav = searchParams.get("yeu-thich");

    setSelectedCategories(cat ? [cat] : []);
    setSearchQuery(q || "");
    setSelectedOccasion(dip || "");
    setWishlistOnly(fav === "1");
    setCurrentPage(1);
  }, [searchParams]);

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
    setOnlyRealImages(false);
    setOnlyHighRes(false);
    setMaxPrice(MAX_CATALOG_PRICE);
    setSearchQuery("");
    setWishlistOnly(false);
    setCurrentPage(1);
  };

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const list = PRODUCTS.filter((p) => {
      if (wishlistOnly && !wishlist.includes(p.id)) return false;
      if (onlyRealImages && !p.hasRealImage) return false;
      if (
        onlyHighRes &&
        (!p.hasRealImage ||
          (p.imageQuality !== "hd" && p.imageQuality !== "high"))
      ) {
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
      if (
        q &&
        !p.name.toLowerCase().includes(q) &&
        !p.code.toLowerCase().includes(q) &&
        !p.shortDescription.toLowerCase().includes(q) &&
        !p.variants.some((v) => v.name.toLowerCase().includes(q))
      ) {
        return false;
      }
      return true;
    });

    const sorted = [...list];
    if (sortBy === "bestseller") {
      const qualityRank = (p: (typeof PRODUCTS)[number]) => {
        if (!p.hasRealImage || p.imageQuality === "missing") return 0;
        if (p.imageQuality === "hd") return 4;
        if (p.imageQuality === "high") return 3;
        if (p.imageQuality === "enhanced") return 2;
        return 1;
      };
      sorted.sort((a, b) => {
        const qa = qualityRank(a);
        const qb = qualityRank(b);
        if (qa !== qb) return qb - qa;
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
    onlyRealImages,
    onlyHighRes,
    selectedCategories,
    selectedSupplier,
    selectedColors,
    selectedOccasion,
    maxPrice,
    searchQuery,
    sortBy,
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
    window.scrollTo({ top: 240, behavior: "smooth" });
  };

  const highResCount = useMemo(
    () =>
      PRODUCTS.filter(
        (p) =>
          p.hasRealImage &&
          (p.imageQuality === "hd" || p.imageQuality === "high")
      ).length,
    []
  );

  const hasActiveFilters =
    selectedCategories.length > 0 ||
    selectedColors.length > 0 ||
    Boolean(selectedSupplier) ||
    Boolean(selectedOccasion) ||
    onlyRealImages ||
    onlyHighRes ||
    maxPrice < MAX_CATALOG_PRICE ||
    Boolean(searchQuery.trim()) ||
    wishlistOnly;

  const FilterPanel = (
    <div className="space-y-4">
      {/* Search inside sidebar */}
      <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-4">
        <label
          htmlFor="shop-search"
          className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A193C]"
        >
          Tìm trong {PRODUCTS.length} mẫu DecoreX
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
          className="mt-2.5 w-full rounded-xl border border-[#EAE0D6] bg-[#FBF6F0] px-3.5 py-2 text-xs text-[#4A193C] focus:border-[#7A3B63] focus:outline-none"
        />
        <label className="mt-3 flex cursor-pointer items-center gap-2 text-xs text-[#6A495F]">
          <input
            type="checkbox"
            checked={onlyHighRes}
            onChange={(e) => {
              setOnlyHighRes(e.target.checked);
              setCurrentPage(1);
            }}
            className="h-4 w-4 accent-[#7A3B63]"
          />
          <span className="font-medium text-[#4A193C]">
            Chỉ hiện ảnh gốc nét cao HD ({highResCount})
          </span>
        </label>
        <label className="mt-2 flex cursor-pointer items-center gap-2 text-xs text-[#6A495F]">
          <input
            type="checkbox"
            checked={onlyRealImages}
            onChange={(e) => {
              setOnlyRealImages(e.target.checked);
              setCurrentPage(1);
            }}
            className="h-4 w-4 accent-[#4A193C]"
          />
          <span>Chỉ hiện mẫu đã có ảnh chụp thật (209)</span>
        </label>
      </div>

      {/* 8 Real DecoreX Categories */}
      <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A193C]">
          Danh mục sản phẩm
        </h3>
        <div className="mt-3 space-y-1.5">
          {CATEGORIES.map((cat) => {
            const count = PRODUCTS.filter(
              (p) => p.categoryId === cat.id
            ).length;
            const checked = selectedCategories.includes(cat.id);
            return (
              <label
                key={cat.id}
                className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-xs text-[#6A495F] transition-colors hover:bg-[#F4ECE4] hover:text-[#4A193C]"
              >
                <span className="flex items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      toggleItem(
                        selectedCategories,
                        cat.id,
                        setSelectedCategories
                      )
                    }
                    className="h-4 w-4 rounded border-[#C9B3BF] accent-[#4A193C]"
                  />
                  <span className={checked ? "font-semibold text-[#4A193C]" : ""}>
                    {cat.shortName}
                  </span>
                </span>
                <span className="text-[11px] text-[#8F7484]">({count})</span>
              </label>
            );
          })}
        </div>
      </div>

      {/* Price Range */}
      <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A193C]">
            Khoảng giá
          </h3>
          <span className="text-xs font-semibold text-[#7A3B63]">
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
          className="mt-3 w-full accent-[#4A193C]"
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
              className={`rounded-full border px-2.5 py-1 text-[11px] transition-colors ${
                maxPrice === preset.value
                  ? "border-[#4A193C] bg-[#4A193C] text-[#FBF6F0]"
                  : "border-[#EAE0D6] bg-[#FBF6F0] text-[#6A495F] hover:border-[#7A3B63]"
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Yarn Colors */}
      <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A193C]">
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
                    ? "scale-110 border-[#4A193C] ring-2 ring-[#7A3B63]/50"
                    : "border-[#DDD0D8] hover:scale-105"
                }`}
                style={{ backgroundColor: color.hex }}
              />
            );
          })}
        </div>
      </div>

      {/* Gift Occasions */}
      <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A193C]">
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
                className={`rounded-full border px-3 py-1 text-xs transition-colors ${
                  active
                    ? "border-[#4A193C] bg-[#4A193C] text-[#FBF6F0]"
                    : "border-[#EAE0D6] bg-[#FBF6F0] text-[#6A495F] hover:border-[#7A3B63]"
                }`}
              >
                {occ}
              </button>
            );
          })}
        </div>
      </div>

      {/* Suppliers / Collections */}
      <div className="rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-4">
        <h3 className="text-xs font-bold uppercase tracking-[0.14em] text-[#4A193C]">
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
                className={`rounded-full border px-3 py-1 text-[11.5px] transition-colors ${
                  active
                    ? "border-[#4A193C] bg-[#F2EBF5] font-semibold text-[#4A193C]"
                    : "border-[#EAE0D6] bg-[#FBF6F0] text-[#6A495F] hover:border-[#7A3B63]"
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
          className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#C9B3BF] bg-[#FBF6F0] py-2.5 text-xs font-semibold text-[#4A193C] hover:border-[#4A193C]"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Xóa tất cả bộ lọc</span>
        </button>
      )}
    </div>
  );

  return (
    <div className="mx-auto max-w-[1280px] px-4 py-8 sm:px-6 lg:py-10">
      {/* Top Collection & Bouquet Studio Banner */}
      <div className="relative overflow-hidden rounded-3xl border border-[#EAE0D6] bg-[#F2EBF5]">
        <div className="grid items-center gap-6 md:grid-cols-12">
          <div className="p-7 sm:p-10 md:col-span-7">
            <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[#7A3B63]">
              Kho mẫu chính hãng DecoreX
            </span>
            <h1 className="font-display mt-2 text-3xl font-bold text-[#4A193C] sm:text-5xl">
              {PRODUCTS.length} Mẫu Hoa Len &amp; Quà Tặng
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[#6A495F]">
              Đầy đủ <strong>{TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại</strong> giá xác nhận — hoặc ghé{" "}
              <strong>Xưởng Tự Mix Bó Hoa</strong> để tự chọn giấy gói và kéo
              thả từng nhành hoa thật theo đúng ý bạn!
            </p>
            <div className="mt-5 flex flex-wrap gap-2.5">
              <Link
                href="/dat-theo-yeu-cau"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#7A3B63] px-6 py-2.5 text-xs font-semibold text-[#FBF6F0] shadow-sm hover:bg-[#9E6544]"
              >
                <Wand2 className="h-3.5 w-3.5" />
                <span>Mở Xưởng Tự Mix Bó Hoa</span>
              </Link>
              <button
                type="button"
                onClick={() => {
                  resetAllFilters();
                  setSelectedCategories(["bouquet"]);
                }}
                className="rounded-full bg-[#4A193C] px-5 py-2.5 text-xs font-semibold text-[#FBF6F0] hover:bg-[#36102B]"
              >
                Bó hoa len (99)
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllFilters();
                  setSelectedCategories(["grad"]);
                }}
                className="rounded-full border border-[#C9B3BF] bg-[#FFFDFB] px-5 py-2.5 text-xs font-semibold text-[#4A193C] hover:border-[#4A193C]"
              >
                Hoa tốt nghiệp (23)
              </button>
            </div>
          </div>

          <div className="h-56 md:col-span-5 md:h-full">
            <img
              src="/images/hero/slide-1-tulip-bouquet.jpg"
              alt="Kho mẫu hoa len thủ công DecoreX"
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      {/* Quick Category Pills Bar (wraps cleanly on desktop/tablet, scrollable on narrow mobile) */}
      <div className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible">
        <button
          type="button"
          onClick={() => {
            setSelectedCategories([]);
            setCurrentPage(1);
          }}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
            selectedCategories.length === 0
              ? "bg-[#4A193C] text-[#FBF6F0]"
              : "border border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:border-[#7A3B63]"
          }`}
        >
          Tất cả ({PRODUCTS.length})
        </button>
        {CATEGORIES.map((cat) => {
          const active =
            selectedCategories.length === 1 &&
            selectedCategories[0] === cat.id;
          const count = PRODUCTS.filter((p) => p.categoryId === cat.id).length;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => {
                setSelectedCategories([cat.id]);
                setCurrentPage(1);
              }}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition-colors ${
                active
                  ? "bg-[#4A193C] text-[#FBF6F0]"
                  : "border border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:border-[#7A3B63]"
              }`}
            >
              {cat.shortName} ({count})
            </button>
          );
        })}
      </div>

      {/* Toolbar */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] px-4 py-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => setMobileFilterOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#EAE0D6] bg-[#FBF6F0] px-3.5 py-2 text-xs font-semibold text-[#4A193C] lg:hidden"
          >
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#7A3B63]" />
            <span>Bộ lọc</span>
          </button>

          <div className="hidden items-center gap-1 rounded-xl border border-[#EAE0D6] bg-[#FBF6F0] p-1 sm:flex">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Xem dạng lưới"
              className={`rounded-lg p-1.5 ${
                viewMode === "grid"
                  ? "bg-[#4A193C] text-[#FBF6F0]"
                  : "text-[#6A495F] hover:text-[#4A193C]"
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
                  ? "bg-[#4A193C] text-[#FBF6F0]"
                  : "text-[#6A495F] hover:text-[#4A193C]"
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>

          <p className="text-xs text-[#6A495F]">
            Hiển thị{" "}
            <strong className="text-[#4A193C]">
              {filteredProducts.length === 0 ? 0 : startIdx + 1}–
              {Math.min(startIdx + ITEMS_PER_PAGE, filteredProducts.length)}
            </strong>{" "}
            trong <strong>{filteredProducts.length}</strong> sản phẩm
          </p>
        </div>

        <div className="flex items-center gap-2">
          <label htmlFor="sort-select" className="text-xs text-[#8F7484]">
            Sắp xếp:
          </label>
          <select
            id="sort-select"
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value as SortKey);
              setCurrentPage(1);
            }}
            className="rounded-xl border border-[#EAE0D6] bg-[#FBF6F0] px-3 py-1.5 text-xs font-medium text-[#4A193C] focus:border-[#7A3B63] focus:outline-none"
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
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {wishlistOnly && (
            <button
              type="button"
              onClick={() => setWishlistOnly(false)}
              className="inline-flex items-center gap-1 rounded-full bg-[#F2EBF5] px-3 py-1 text-xs font-medium text-[#4A193C]"
            >
              <span>Đang xem Yêu thích</span>
              <X className="h-3 w-3" />
            </button>
          )}
          {selectedCategories.map((cid) => (
            <button
              key={cid}
              type="button"
              onClick={() =>
                toggleItem(selectedCategories, cid, setSelectedCategories)
              }
              className="inline-flex items-center gap-1 rounded-full bg-[#F2EBF5] px-3 py-1 text-xs font-medium text-[#4A193C]"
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
              className="inline-flex items-center gap-1 rounded-full bg-[#F2EBF5] px-3 py-1 text-xs font-medium text-[#4A193C]"
            >
              <span>Màu: {getColorById(cid)?.name}</span>
              <X className="h-3 w-3" />
            </button>
          ))}
          {selectedSupplier && (
            <button
              type="button"
              onClick={() => setSelectedSupplier("")}
              className="inline-flex items-center gap-1 rounded-full bg-[#F2EBF5] px-3 py-1 text-xs font-medium text-[#4A193C]"
            >
              <span>{selectedSupplier}</span>
              <X className="h-3 w-3" />
            </button>
          )}
          <button
            type="button"
            onClick={resetAllFilters}
            className="text-xs font-semibold text-[#7A3B63] underline underline-offset-4 hover:text-[#4A193C]"
          >
            Xóa tất cả
          </button>
        </div>
      )}

      {/* Main 2-Column Layout */}
      <div className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-9">
          {pageItems.length === 0 ? (
            <div className="rounded-3xl border border-[#EAE0D6] bg-[#FFFDFB] px-6 py-16 text-center">
              <p className="font-display text-3xl font-bold text-[#4A193C]">
                Chưa tìm thấy sản phẩm phù hợp
              </p>
              <p className="mx-auto mt-2 max-w-md text-sm text-[#6A495F]">
                Bạn thử bỏ bớt bộ lọc hoặc ghé Xưởng Tự Mix Bó Hoa để tự phối
                từng cành hoa len theo đúng sở thích nhé!
              </p>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="rounded-full bg-[#4A193C] px-6 py-2.5 text-xs font-semibold text-[#FBF6F0]"
                >
                  Xem lại toàn bộ {PRODUCTS.length} mẫu
                </button>
                <Link
                  href="/dat-theo-yeu-cau"
                  className="rounded-full border border-[#7A3B63] px-6 py-2.5 text-xs font-semibold text-[#7A3B63]"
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

              {/* Pagination Controls */}
              {totalPages > 1 && (
                <nav
                  aria-label="Phân trang sản phẩm"
                  className="mt-10 flex flex-wrap items-center justify-center gap-2"
                >
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => goToPage(safePage - 1)}
                    className="inline-flex h-10 items-center gap-1 rounded-full border border-[#EAE0D6] bg-[#FFFDFB] px-4 text-xs font-semibold text-[#4A193C] disabled:opacity-40 hover:border-[#7A3B63]"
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
                            <span className="px-1 text-xs text-[#8F7484]">
                              ...
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={() => goToPage(pageNum)}
                            aria-current={
                              pageNum === safePage ? "page" : undefined
                            }
                            className={`h-10 min-w-10 rounded-full px-3 text-xs font-semibold transition-colors ${
                              pageNum === safePage
                                ? "bg-[#4A193C] text-[#FBF6F0]"
                                : "border border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:border-[#7A3B63]"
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
                    className="inline-flex h-10 items-center gap-1 rounded-full border border-[#EAE0D6] bg-[#FFFDFB] px-4 text-xs font-semibold text-[#4A193C] disabled:opacity-40 hover:border-[#7A3B63]"
                  >
                    <span>Sau</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </nav>
              )}
            </>
          )}
        </div>

        {/* Desktop Right Filter Sidebar */}
        <aside className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24">{FilterPanel}</div>
        </aside>
      </div>

      {/* Mobile Filter Drawer */}
      <ModalDialog
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        ariaLabel="Bộ lọc sản phẩm DecoreX"
        variant="drawer-right"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-[#EAE0D6] px-5 py-4">
            <h2 className="font-display text-2xl font-bold text-[#4A193C]">
              Bộ lọc DecoreX
            </h2>
            <button
              type="button"
              autoFocus
              onClick={() => setMobileFilterOpen(false)}
              aria-label="Đóng bộ lọc"
              className="inline-flex h-9 w-9 items-center justify-center rounded-full hover:bg-[#F2EBF5]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{FilterPanel}</div>
          <div className="border-t border-[#EAE0D6] bg-[#FFFDFB] p-4">
            <button
              type="button"
              onClick={() => setMobileFilterOpen(false)}
              className="w-full rounded-full bg-[#4A193C] py-3 text-xs font-semibold text-[#FBF6F0]"
            >
              Xem {filteredProducts.length} sản phẩm
            </button>
          </div>
        </div>
      </ModalDialog>
    </div>
  );
}
