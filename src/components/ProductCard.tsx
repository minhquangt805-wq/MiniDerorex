"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Eye,
  Heart,
  Images,
  Layers,
  Plus,
  ShoppingBag,
  Star,
} from "lucide-react";
import {
  Product,
  formatPriceRange,
  formatVND,
  getCategoryById,
  getComparableOriginalPrice,
} from "@/data/catalog";
import {
  getCleanProductCover,
} from "@/lib/productImages";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
  layout?: "grid" | "list";
}

export function ProductCard({ product, layout = "grid" }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlist, openQuickView } = useStore();
  const isLiked = wishlist.includes(product.id);
  const category = getCategoryById(product.categoryId);
  const cardImgSrc = getCleanProductCover(product);
  const [retryOriginal, setRetryOriginal] = useState<string>();
  const [failedSource, setFailedSource] = useState<string>();
  const hasPhoto = Boolean(cardImgSrc) && product.imageQuality !== "missing";
  if (!hasPhoto) return null;
  const requiresVariant = product.variants.length > 1;
  const useOriginal = !cardImgSrc.startsWith("/") || retryOriginal === cardImgSrc;
  const handlePurchase = () => {
    if (requiresVariant) openQuickView(product);
    else addToCart({ product });
  };
  const renderPhoto = (sizes: string) => failedSource === cardImgSrc ? (
    <span className="absolute inset-0 grid place-items-center px-3 text-center text-xs text-[#5C164E]">
      Chưa tải được ảnh sản phẩm
    </span>
  ) : (
    <Image
      src={cardImgSrc}
      alt={product.name}
      fill
      quality={85}
      unoptimized={useOriginal}
      sizes={sizes}
      onError={() => {
        if (useOriginal) setFailedSource(cardImgSrc);
        else setRetryOriginal(cardImgSrc);
      }}
      className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
    />
  );
  const isTrueHD =
    failedSource !== cardImgSrc &&
    ((product.nativeImageWidth ?? 0) >= 800 || product.imageQuality === "hd");
  const albumCount = product.gallery?.length || 1;

  const originalPrice = getComparableOriginalPrice(product);
  const discountPct = originalPrice
    ? Math.round(((originalPrice - product.price) / originalPrice) * 100)
    : null;

  if (layout === "list") {
    return (
      <article className="product-card glass-card glass-hover-lift group flex flex-col gap-5 p-4 sm:flex-row">
        <div className="relative aspect-[4/3.6] w-full shrink-0 overflow-hidden rounded-[16px] border border-white/65 bg-white/30 sm:aspect-square sm:w-52">
          {renderPhoto("(max-width: 639px) calc(100vw - 64px), 208px")}
          <div className="pointer-events-none absolute right-2.5 top-2.5 flex flex-col items-end gap-1">
            {isTrueHD && (
              <span className="rounded-full border border-white/75 bg-white/65 px-2 py-0.5 text-[9.5px] font-bold tracking-wide text-[#5C164E] backdrop-blur-md">
                HD
              </span>
            )}
            {discountPct && discountPct >= 5 && (
              <span className="rounded-full bg-[#B65A42] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                -{discountPct}%
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between py-1 text-[#5C164E]">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#5C164E]/75">
                <span className="font-semibold text-[#5C164E]">
                  {category?.shortName}
                </span>
                <span>•</span>
                <span>Mã {product.code}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-[#5C164E]/80">
                <Star className="h-3.5 w-3.5 fill-[#DFAA3B] text-[#DFAA3B]" />
                <span className="font-semibold text-[#5C164E]">
                  {product.rating.toFixed(1)}
                </span>
                <span>
                  ({product.reviewCount}) • Đã bán {product.soldCount}
                </span>
              </div>
            </div>

            <h3 className="font-display mt-1.5 text-2xl font-bold text-[#5C164E]">
              <Link
                href={`/san-pham/${product.slug}`}
                className="card-link hover:underline"
              >
                {product.name}
              </Link>
            </h3>

            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#5C164E]/85">
              {product.shortDescription}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-white/60 bg-white/30 px-3 py-1 text-xs text-[#5C164E]">
              <Layers className="h-3 w-3" />
              <span>
                {product.variants.length} phân loại màu &amp; mẫu •{" "}
                {product.supplier}
              </span>
            </p>
          </div>

          <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/55 pt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#5C164E]">
                {formatPriceRange(product.price, product.maxPrice)}
              </span>
              {originalPrice && (
                <span className="text-sm text-[#5C164E]/60 line-through">
                  {formatVND(originalPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isLiked ? "Bỏ yêu thích" : "Lưu yêu thích"}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border transition-colors ${
                  isLiked
                    ? "border-[#5C164E] bg-[#5C164E] text-white"
                    : "border-white/65 bg-white/35 text-[#5C164E] hover:bg-white/60"
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => openQuickView(product)}
                className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-white/65 bg-white/35 px-4 text-xs font-semibold text-[#5C164E] hover:bg-white/60"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Xem nhanh</span>
              </button>
              <button
                type="button"
                onClick={handlePurchase}
                disabled={!product.inStock}
                className="btn-plum-solid inline-flex h-10 items-center gap-1.5 px-5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>{!product.inStock ? "Hết hàng" : requiresVariant ? "Chọn mẫu" : "Thêm vào giỏ"}</span>
              </button>
            </div>
          </footer>
        </div>
      </article>
    );
  }

  /* UNIFIED LIQUID-GLASS PRODUCT CARD (bg-white/25 backdrop-blur-md rounded-[22px]) */
  return (
    <article className="product-card glass-card glass-hover-lift group flex flex-col p-2.5 sm:p-3">
      {/* Studio Photo Frame */}
      <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-[16px] border border-white/60 bg-white/30">
        {renderPhoto("(max-width: 767px) 50vw, (max-width: 1023px) 33vw, 330px")}

        {/* Badges */}
        {(discountPct && discountPct >= 5) || isTrueHD ? (
          <div className="pointer-events-none absolute right-2 top-2 flex items-center gap-1">
            {isTrueHD && (
              <span className="rounded-full border border-white/75 bg-white/65 px-2 py-0.5 text-[9px] font-bold tracking-wider text-[#5C164E] backdrop-blur-md">
                HD
              </span>
            )}
            {discountPct && discountPct >= 5 && (
              <span className="rounded-full bg-[#B65A42] px-2 py-0.5 text-[9.5px] font-bold text-white">
                -{discountPct}%
              </span>
            )}
          </div>
        ) : null}

        {albumCount > 1 && (
          <span className="pointer-events-none absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-full border border-white/65 bg-[#5C164E]/78 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md transition-opacity duration-200 sm:group-hover:opacity-0">
            <Images className="h-2.5 w-2.5 text-[#DFAA3B]" />
            <span>{albumCount} ảnh</span>
          </span>
        )}
        {!product.inStock && (
          <span className="pointer-events-none absolute bottom-2 left-2 rounded-full bg-[#5C164E]/90 px-2.5 py-1 text-[10px] font-bold text-white shadow-sm">
            Hết hàng
          </span>
        )}

        {/* Top-Left Wishlist Button */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          className={`absolute left-2 top-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/70 backdrop-blur-md transition-all ${
            isLiked
              ? "bg-white/90 text-[#B65A42] opacity-100 shadow-sm"
              : "bg-white/55 text-[#5C164E] opacity-90 hover:bg-white/85 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
        </button>

        {/* Mobile Quick Add */}
        <button
          type="button"
          onClick={handlePurchase}
          aria-label={requiresVariant ? `Chọn mẫu ${product.name}` : `Thêm nhanh ${product.name} vào giỏ`}
          disabled={!product.inStock}
          className="absolute bottom-2 right-2 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#5C164E] text-white shadow-md disabled:cursor-not-allowed disabled:opacity-50 sm:hidden"
        >
          {requiresVariant ? <Layers className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>

        {/* Desktop Hover / Focus Frosted Action Bar */}
        <div className="hidden sm:flex absolute inset-x-2 bottom-2 z-10 translate-y-2 items-center gap-1.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
          <button
            type="button"
            onClick={handlePurchase}
            disabled={!product.inStock}
            className="btn-plum-solid flex flex-1 items-center justify-center gap-1.5 !rounded-xl px-3 py-2 text-[11.5px] font-semibold disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>{!product.inStock ? "Hết hàng" : requiresVariant ? "Chọn mẫu" : "Thêm nhanh"}</span>
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Xem nhanh phân loại ${product.name}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-white/75 bg-white/75 text-[#5C164E] backdrop-blur-md hover:bg-white"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Text Block inside Frosted Glass Card */}
      <div className="px-1 pt-3 pb-0.5 text-[#5C164E]">
        <h3 className="font-display line-clamp-2 min-h-[2.6rem] text-[16px] font-bold leading-snug text-[#5C164E]">
          <Link
            href={`/san-pham/${product.slug}`}
            className="card-link hover:underline"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-1.5 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className="text-[16px] font-bold tracking-tight text-[#5C164E]">
              {product.maxPrice > product.price
                ? `Từ ${formatVND(product.price)}`
                : formatVND(product.price)}
            </span>
            {originalPrice && (
              <span className="text-[12px] text-[#5C164E]/60 line-through">
                {formatVND(originalPrice)}
              </span>
            )}
          </div>

          {product.variants.length > 1 && (
            <span className="rounded-full border border-white/60 bg-white/30 px-2 py-0.5 text-[10.5px] font-semibold text-[#5C164E]/85">
              {product.variants.length} mẫu
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
