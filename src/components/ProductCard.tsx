"use client";

import React from "react";
import Link from "next/link";
import { Eye, Heart, ImageOff, Images, Layers, Plus, ShoppingBag, Star } from "lucide-react";
import {
  Product,
  formatPriceRange,
  formatVND,
  getCategoryById,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

interface ProductCardProps {
  product: Product;
  layout?: "grid" | "list" | "featured";
}

export function ProductCard({ product, layout = "grid" }: ProductCardProps) {
  const { addToCart, toggleWishlist, wishlist, openQuickView } = useStore();
  const isLiked = wishlist.includes(product.id);
  const category = getCategoryById(product.categoryId);
  const cardImgSrc = product.cardImage || product.image || "";
  const hasPhoto = Boolean(cardImgSrc) && product.imageQuality !== "missing";
  const imgW =
    product.imageWidth && product.imageWidth > 0
      ? Math.min(product.imageWidth, 640)
      : 640;
  const imgH =
    product.imageHeight && product.imageHeight > 0
      ? Math.min(product.imageHeight, 640)
      : 640;
  const isTrueHD = product.imageQuality === "hd";
  const albumCount = product.gallery?.length || (hasPhoto ? 1 : 0);

  const discountPct =
    product.originalPrice && product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) *
            100
        )
      : null;

  if (layout === "list") {
    return (
      <article className="product-card card-lift group flex flex-col gap-5 rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-4 hover:border-[#D3BEC9] hover:shadow-[0_14px_34px_rgba(74,25,60,0.08)] sm:flex-row">
        <div className="relative aspect-[4/3.6] w-full shrink-0 overflow-hidden rounded-xl bg-[#F4ECE4] ring-1 ring-inset ring-[#4A193C]/6 sm:aspect-square sm:w-52">
          {hasPhoto ? (
            <img
              src={cardImgSrc}
              alt={product.name}
              width={imgW}
              height={imgH}
              loading="lazy"
              decoding="async"
              className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-4 text-center text-[#8F7484]">
              <ImageOff className="h-7 w-7 opacity-60" />
              <span className="text-[11px] font-semibold text-[#6A495F]">
                Chưa có ảnh gốc
              </span>
              <span className="text-[10px]">{product.code}</span>
            </div>
          )}
          <div className="pointer-events-none absolute right-2.5 top-2.5 flex flex-col items-end gap-1">
            {isTrueHD && (
              <span className="rounded bg-[#FFFDFB]/92 px-2 py-0.5 text-[9.5px] font-bold tracking-wide text-[#4A193C] shadow-xs">
                HD
              </span>
            )}
            {discountPct && discountPct >= 5 && (
              <span className="rounded bg-[#B65A42] px-2 py-0.5 text-[10px] font-bold text-white shadow-xs">
                -{discountPct}%
              </span>
            )}
          </div>
        </div>

        <div className="flex flex-1 flex-col justify-between py-1">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs text-[#8F7484]">
                <span className="font-semibold text-[#7A3B63]">
                  {category?.shortName}
                </span>
                <span>•</span>
                <span>Mã {product.code}</span>
              </div>
              <div className="flex items-center gap-1 text-xs text-[#6A495F]">
                <Star className="h-3.5 w-3.5 fill-[#DDA53E] text-[#DDA53E]" />
                <span className="font-semibold text-[#4A193C]">
                  {product.rating.toFixed(1)}
                </span>
                <span className="text-[#8F7484]">
                  ({product.reviewCount}) • Đã bán {product.soldCount}
                </span>
              </div>
            </div>

            <h3 className="font-display mt-1.5 text-2xl font-bold text-[#4A193C]">
              <Link
                href={`/san-pham/${product.slug}`}
                className="card-link transition-colors group-hover:text-[#7A3B63]"
              >
                {product.name}
              </Link>
            </h3>

            <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-[#6A495F]">
              {product.shortDescription}
            </p>
            <p className="mt-2 inline-flex items-center gap-1.5 rounded-md bg-[#F4ECE4] px-2.5 py-1 text-xs text-[#6A495F]">
              <Layers className="h-3 w-3 text-[#7A3B63]" />
              <span>
                {product.variants.length} phân loại màu &amp; mẫu •{" "}
                {product.supplier}
              </span>
            </p>
          </div>

          <footer className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#EAE0D6] pt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-lg font-bold text-[#4A193C]">
                {formatPriceRange(product.price, product.maxPrice)}
              </span>
              {product.originalPrice && (
                <span className="text-sm text-[#8F7484] line-through">
                  {formatVND(product.originalPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => toggleWishlist(product.id)}
                aria-label={isLiked ? "Bỏ yêu thích" : "Lưu yêu thích"}
                className={`inline-flex h-10 w-10 items-center justify-center rounded-md border transition-colors ${
                  isLiked
                    ? "border-[#4A193C] bg-[#F2EBF5] text-[#4A193C]"
                    : "border-[#EAE0D6] text-[#6A495F] hover:border-[#4A193C] hover:text-[#4A193C]"
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
              </button>
              <button
                type="button"
                onClick={() => openQuickView(product)}
                className="inline-flex h-10 items-center gap-1.5 rounded-md border border-[#EAE0D6] bg-[#FBF6F0] px-4 text-xs font-medium text-[#4A193C] transition-colors hover:border-[#4A193C]"
              >
                <Eye className="h-3.5 w-3.5" />
                <span>Xem nhanh</span>
              </button>
              <button
                type="button"
                onClick={() => addToCart({ product })}
                className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[#4A193C] px-5 text-xs font-semibold text-[#FBF6F0] transition-colors hover:bg-[#36102B]"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                <span>Thêm vào giỏ</span>
              </button>
            </div>
          </footer>
        </div>
      </article>
    );
  }

  /* CLEAN GALLERY BORDERLESS CARD (Matches Reference Editorial Minimalism) */
  const featured = layout === "featured";

  return (
    <article className="product-card group flex flex-col">
      {/* Softly Rounded Clean Studio Photo Frame */}
      <div className="relative aspect-[4/3.6] w-full overflow-hidden rounded-[12px] bg-[#F4ECE4] shadow-[0_4px_16px_rgba(74,25,60,0.055)] ring-1 ring-inset ring-[#4A193C]/6 transition-shadow duration-300 group-hover:shadow-[0_14px_32px_rgba(74,25,60,0.12)]">
        {hasPhoto ? (
          <img
            src={cardImgSrc}
            alt={product.name}
            width={imgW}
            height={imgH}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.045]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-[#F4ECE4] px-4 text-center text-[#8F7484]">
            <ImageOff className="h-8 w-8 text-[#7A3B63]/55" />
            <span className="text-xs font-semibold text-[#6A495F]">
              Chưa có ảnh sản phẩm gốc
            </span>
            <span className="rounded bg-[#EAE0D6] px-2.5 py-0.5 text-[10px] font-medium text-[#6A495F]">
              {product.code}
            </span>
          </div>
        )}

        {/* Minimal Top-Right Discount / Honest HD Marker (unobtrusive) */}
        {!featured && ((discountPct && discountPct >= 5) || isTrueHD) ? (
          <div className="pointer-events-none absolute right-2.5 top-2.5 flex items-center gap-1">
            {isTrueHD && (
              <span className="rounded bg-[#FFFDFB]/90 px-1.5 py-0.5 text-[9px] font-bold tracking-wider text-[#4A193C] shadow-2xs backdrop-blur-xs">
                HD
              </span>
            )}
            {discountPct && discountPct >= 5 && (
              <span className="rounded bg-[#B65A42] px-1.5 py-0.5 text-[9.5px] font-bold text-white shadow-2xs">
                -{discountPct}%
              </span>
            )}
          </div>
        ) : null}

        {/* Subtle Multi-Photo Indicator (appears only when product has >1 album photo, hides on hover) */}
        {!featured && albumCount > 1 && (
          <span className="pointer-events-none absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded bg-[#4A193C]/78 px-2 py-0.5 text-[10px] font-medium text-[#FBF6F0] backdrop-blur-xs transition-opacity duration-200 sm:group-hover:opacity-0">
            <Images className="h-2.5 w-2.5 text-[#F1C978]" />
            <span>{albumCount} ảnh</span>
          </span>
        )}

        {/* Top-Left Wishlist Button (subtle translucent, reveals clearly on hover or when liked) */}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id)}
          aria-label={isLiked ? "Bỏ yêu thích" : "Thêm vào yêu thích"}
          className={`absolute left-2.5 top-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all ${
            isLiked
              ? "bg-[#FFFDFB] text-[#B65A42] opacity-100 shadow-sm"
              : "bg-[#FFFDFB]/82 text-[#4A193C] opacity-90 hover:bg-[#FFFDFB] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
          }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? "fill-current" : ""}`} />
        </button>

        {/* Mobile Touch Quick-Add Button */}
        <button
          type="button"
          onClick={() => addToCart({ product })}
          aria-label={`Thêm nhanh ${product.name} vào giỏ`}
          className="absolute bottom-2.5 right-2.5 z-10 inline-flex h-8 w-8 items-center justify-center rounded-full bg-[#4A193C]/92 text-[#FBF6F0] shadow-md backdrop-blur-xs sm:hidden"
        >
          <Plus className="h-4 w-4" />
        </button>

        {/* Desktop Hover / Focus Action Bar */}
        <div className="hidden sm:flex absolute inset-x-2.5 bottom-2.5 z-10 translate-y-2 items-center gap-1.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 focus-within:translate-y-0 focus-within:opacity-100">
          <button
            type="button"
            onClick={() => addToCart({ product })}
            className="flex flex-1 items-center justify-center gap-1.5 rounded-[5px] bg-[#4A193C]/95 px-3 py-2 text-[11.5px] font-semibold text-[#FBF6F0] shadow-md backdrop-blur-sm transition-colors hover:bg-[#36102B]"
          >
            <ShoppingBag className="h-3.5 w-3.5" />
            <span>Thêm nhanh</span>
          </button>
          <button
            type="button"
            onClick={() => openQuickView(product)}
            aria-label={`Xem nhanh phân loại ${product.name}`}
            className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-[5px] bg-[#FFFDFB]/95 text-[#4A193C] shadow-md transition-colors hover:bg-[#F2EBF5]"
          >
            <Eye className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className={featured ? "px-1 pt-1.5" : "pt-3"}>
        <h3 className={featured
          ? "font-display line-clamp-2 text-lg font-semibold leading-tight text-[#4B0E36] xl:text-[25px]"
          : "line-clamp-2 min-h-[2.6rem] text-[15px] font-medium leading-snug text-[#4A193C]"
        }>
          <Link
            href={`/san-pham/${product.slug}`}
            className="card-link transition-colors group-hover:text-[#7A3B63]"
          >
            {product.name}
          </Link>
        </h3>

        <div className="mt-1 flex flex-wrap items-baseline justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-2">
            <span className={featured
              ? "font-display text-xl font-bold tracking-tight text-[#4B0E36] xl:text-[28px]"
              : "text-[16px] font-bold tracking-tight text-[#4A193C]"
            }>
              {product.maxPrice > product.price
                ? `Từ ${formatVND(product.price)}`
                : formatVND(product.price)}
            </span>
            {!featured && product.originalPrice && (
              <span className="text-[12px] text-[#9A8090] line-through">
                {formatVND(product.originalPrice)}
              </span>
            )}
          </div>

          {!featured && product.variants.length > 1 && (
            <span className="text-[11px] font-medium text-[#8F7484]">
              {product.variants.length} mẫu
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
