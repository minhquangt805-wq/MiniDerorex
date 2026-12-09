"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Gift,
  Heart,
  Info,
  Layers,
  MessageCircle,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Wand2,
  X,
  ZoomIn,
} from "lucide-react";
import {
  Product,
  ProductVariant,
  SITE_CONFIG,
  VISIBLE_PRODUCTS,
  formatVND,
  getCategoryById,
} from "@/data/catalog";
import {
  FALLBACK_STUDIO_IMAGE,
  getProductImagePriority,
} from "@/lib/productImages";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ModalDialog } from "./ModalDialog";
import { GoldenBrushFlourish } from "./GoldenBrushFlourish";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlist } = useStore();

  const rawAlbumImages =
    product.gallery && product.gallery.length > 0
      ? product.gallery.filter(Boolean)
      : product.image
        ? [product.image]
        : [];
  const hdOnlyImages = rawAlbumImages.filter((u) =>
    u.includes("/images/decorex/hd/")
  );
  const isHdProduct = hdOnlyImages.length > 0;
  const isApprovedVariantPhoto = (image: string) =>
    image.includes("/images/decorex/hd/") ||
    image.includes("/images/decorex/partner-originals/") ||
    image.includes("/images/decorex/enhanced/detail/originals_hd_and_album/");
  const resolveVariantImage = (v: ProductVariant | undefined): string | null => {
    if (!v?.image) return null;
    if (isHdProduct && !isApprovedVariantPhoto(v.image)) return null;
    return v.image;
  };

  const baseAlbumImages = isHdProduct ? hdOnlyImages : rawAlbumImages;
  const albumImages = [...baseAlbumImages];
  for (const v of product.variants) {
    const vImg = resolveVariantImage(v);
    if (vImg && !albumImages.includes(vImg)) {
      albumImages.push(vImg);
    }
  }

  const primaryCover = albumImages[0] || product.image || "";
  const uniqueVariantImages = new Set(
    product.variants
      .map((v) => resolveVariantImage(v) || primaryCover)
      .filter(Boolean)
  );
  const hasDistinctVariantImages = uniqueVariantImages.size > 1;
  const isSingleSharedImageMultiVariant =
    product.variants.length > 1 && !hasDistinctVariantImages;

  const initialVariantImg = resolveVariantImage(product.variants[0]);
  const initialPhotoIdx =
    initialVariantImg && albumImages.includes(initialVariantImg)
      ? albumImages.indexOf(initialVariantImg)
      : 0;

  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [cardMessage, setCardMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(initialPhotoIdx);
  const [variantPhotoOverride, setVariantPhotoOverride] = useState<string | null>(
    null
  );
  const [failedPhotoSrc, setFailedPhotoSrc] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"desc" | "care" | "reviews">(
    "desc"
  );

  const hasPhoto = albumImages.length > 0 && product.imageQuality !== "missing";
  const safePhotoIdx = Math.min(
    activePhotoIdx,
    Math.max(0, albumImages.length - 1)
  );
  const activePhotoSrc = variantPhotoOverride || albumImages[safePhotoIdx] || "";
  const displayPhotoSrc =
    activePhotoSrc && failedPhotoSrc !== activePhotoSrc
      ? activePhotoSrc
      : FALLBACK_STUDIO_IMAGE;
  const isNativeHighRes =
    hasPhoto &&
    product.hasRealImage &&
    (product.imageQuality === "hd" || product.imageQuality === "high");
  const isEnhancedPhoto =
    hasPhoto && product.hasRealImage && product.imageQuality === "enhanced";
  const isLowResThumb =
    hasPhoto &&
    product.imageQuality === "thumbnail" &&
    (product.imageWidth || 0) > 0 &&
    (product.imageWidth || 0) < 300;
  const canZoom = hasPhoto && (isNativeHighRes || isEnhancedPhoto);

  const prevPhoto = () => {
    setVariantPhotoOverride(null);
    setFailedPhotoSrc(null);
    setActivePhotoIdx((i) => (i - 1 + albumImages.length) % albumImages.length);
  };
  const nextPhoto = () => {
    setVariantPhotoOverride(null);
    setFailedPhotoSrc(null);
    setActivePhotoIdx((i) => (i + 1) % albumImages.length);
  };

  const handleSelectVariant = (idx: number) => {
    setSelectedVariantIdx(idx);
    setFailedPhotoSrc(null);
    const chosen = product.variants[idx];
    const vImg = resolveVariantImage(chosen);
    if (vImg) {
      const matchIdx = albumImages.indexOf(vImg);
      if (matchIdx >= 0) {
        setActivePhotoIdx(matchIdx);
        setVariantPhotoOverride(null);
      } else {
        setVariantPhotoOverride(vImg);
      }
    } else {
      setVariantPhotoOverride(null);
      setActivePhotoIdx(0);
    }
  };

  const isLiked = wishlist.includes(product.id);
  const category = getCategoryById(product.categoryId);
  const activeVariant =
    product.variants[selectedVariantIdx] || product.variants[0];
  const pkg =
    product.packagingOptions[selectedPkgIndex] || product.packagingOptions[0];
  const unitPrice =
    (activeVariant?.price ?? product.price) + (pkg?.extraPrice || 0);

  const complementary = VISIBLE_PRODUCTS.filter((p) => p.id !== product.id)
    .sort((a, b) => {
      const pa = getProductImagePriority(a);
      const pb = getProductImagePriority(b);
      if (pa !== pb) return pb - pa;
      const aDiff = a.categoryId !== product.categoryId ? 1 : 0;
      const bDiff = b.categoryId !== product.categoryId ? 1 : 0;
      return bDiff - aDiff;
    })
    .slice(0, 4);

  const handleAdd = (goCheckout: boolean) => {
    addToCart({
      product,
      variantName: activeVariant?.name,
      variantPrice: activeVariant?.price,
      packagingLabel: pkg?.label,
      extraPrice: pkg?.extraPrice,
      cardMessage,
      quantity,
      openDrawer: !goCheckout,
    });
    if (goCheckout) {
      router.push("/thanh-toan");
    }
  };

  return (
    <div className="mx-auto max-w-[1320px] px-4 pt-[88px] pb-10 sm:px-6 lg:px-8">
      {/* Frosted Breadcrumb Pill */}
      <nav
        aria-label="Breadcrumb"
        className="liquid-glass-nav-pill mb-6 inline-flex flex-wrap items-center gap-2 px-4 py-1.5 text-xs text-[#5C164E]/80"
      >
        <Link href="/" className="hover:text-[#5C164E] hover:underline">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/san-pham" className="hover:text-[#5C164E] hover:underline">
          Cửa hàng
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link
              href={`/san-pham?danh-muc=${category.slug}`}
              className="hover:text-[#5C164E] hover:underline"
            >
              {category.shortName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-bold text-[#5C164E]">{product.name}</span>
      </nav>

      {/* Main 2-Column Frosted Glass Showcase */}
      <div className="grid items-start gap-7 lg:grid-cols-12">
        {/* Left Glass Photo Album */}
        <div className="lg:col-span-5">
          <div className="sticky top-[88px] space-y-3">
            <div className="glass-card overflow-hidden p-3">
              <div className="group relative aspect-square w-full overflow-hidden rounded-[16px] border border-white/60 bg-white/30">
                {hasPhoto ? (
                  <button
                    type="button"
                    onClick={() => canZoom && setZoomOpen(true)}
                    disabled={!canZoom}
                    aria-label={
                      canZoom
                        ? `Phóng to ảnh ${product.name}`
                        : product.name
                    }
                    className={`block h-full w-full ${
                      canZoom ? "cursor-zoom-in" : "cursor-default"
                    }`}
                  >
                    <img
                      key={displayPhotoSrc}
                      src={displayPhotoSrc}
                      alt={`${product.name} — ${activeVariant?.name || `ảnh ${safePhotoIdx + 1}`}`}
                      width={product.imageWidth || 1000}
                      height={product.imageHeight || 1000}
                      fetchPriority="high"
                      onError={() => {
                        if (activePhotoSrc) setFailedPhotoSrc(activePhotoSrc);
                      }}
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </button>
                ) : (
                  <img
                    src={FALLBACK_STUDIO_IMAGE}
                    alt={product.name}
                    width={1000}
                    height={1000}
                    className="h-full w-full object-cover"
                  />
                )}

                <div className="pointer-events-none absolute left-3 top-3 flex items-center gap-1.5">
                  {isNativeHighRes && product.imageWidth && product.imageHeight && (
                    <span className="rounded-full border border-white/75 bg-white/70 px-2.5 py-1 text-[10.5px] font-bold text-[#5C164E] backdrop-blur-md">
                      Ảnh gốc HD {product.imageWidth}×{product.imageHeight}
                    </span>
                  )}
                  {isEnhancedPhoto && product.imageWidth && product.imageHeight && (
                    <span className="rounded-full border border-white/75 bg-white/70 px-2.5 py-1 text-[10.5px] font-semibold text-[#5C164E] backdrop-blur-md">
                      Ảnh thật tăng nét • {product.imageWidth}×{product.imageHeight}
                    </span>
                  )}
                  {isLowResThumb && product.imageWidth && product.imageHeight && (
                    <span className="rounded-full border border-white/75 bg-white/75 px-2.5 py-1 text-[10.5px] font-semibold text-[#5C164E]">
                      {product.imageWidth}×{product.imageHeight}px
                    </span>
                  )}
                  {albumImages.length > 1 && (
                    <span className="rounded-full bg-[#5C164E]/82 px-2.5 py-1 text-[10.5px] font-semibold text-white backdrop-blur-md">
                      {safePhotoIdx + 1} / {albumImages.length}
                    </span>
                  )}
                </div>

                {albumImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevPhoto}
                      aria-label="Ảnh trước"
                      className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-white/70 text-[#5C164E] backdrop-blur-md hover:bg-white"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextPhoto}
                      aria-label="Ảnh tiếp theo"
                      className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-white/70 text-[#5C164E] backdrop-blur-md hover:bg-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                {hasPhoto && activeVariant && (
                  <div className="pointer-events-none absolute bottom-3 left-3 max-w-[60%]">
                    <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/75 bg-white/82 px-3 py-1.5 text-[11px] font-semibold text-[#5C164E] shadow-xs backdrop-blur-md">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B65A42]" />
                      <span className="truncate">{activeVariant.name}</span>
                    </span>
                  </div>
                )}

                {canZoom && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-[#5C164E]/85 px-3.5 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:bg-[#5C164E]"
                  >
                    <ZoomIn className="h-3.5 w-3.5 text-[#DFAA3B]" />
                    <span>Phóng to ảnh</span>
                  </button>
                )}
              </div>

              <div className="mt-3 flex items-center justify-between px-1 text-xs text-[#5C164E]/85">
                <span>
                  Mã sản phẩm: <strong className="text-[#5C164E]">{product.code}</strong>
                </span>
                <span>Xưởng: {product.supplier}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Glass Product Controls Card */}
        <div className="glass-card p-6 text-[#5C164E] sm:p-8 lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/65 bg-white/35 px-3.5 py-1 text-xs font-semibold text-[#5C164E]">
            <Sparkles className="h-3.5 w-3.5 text-[#DFAA3B]" />
            <span>{product.leadTimeNote}</span>
          </span>

          <h1 className="font-display mt-3 text-3xl font-bold italic leading-tight text-[#5C164E] sm:text-4xl">
            {product.name}
          </h1>
          <GoldenBrushFlourish variant="under-left" />

          <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs text-[#5C164E]/80">
            <div className="flex items-center gap-1 text-[#DFAA3B]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
              <span className="ml-1 font-bold text-[#5C164E]">
                {product.rating.toFixed(1)}
              </span>
            </div>
            <span>({product.reviewCount} đánh giá)</span>
            <span>•</span>
            <span>Đã bán {product.soldCount}</span>
          </div>

          <div className="mt-4 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-[#5C164E]">
              {formatVND(unitPrice)}
            </span>
            {product.originalPrice && (
              <span className="text-base text-[#5C164E]/60 line-through">
                {formatVND(product.originalPrice)}
              </span>
            )}
            {activeVariant && (
              <span className="rounded-full border border-white/65 bg-white/40 px-3 py-0.5 text-xs font-semibold text-[#3D5A35]">
                {activeVariant.stock > 0
                  ? `Còn ${activeVariant.stock} sản phẩm`
                  : "Nhận móc theo đơn"}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#5C164E]/88">
            {product.shortDescription}
          </p>

          {/* Variants Selector */}
          <div className="mt-6">
            <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C164E]">
              <Layers className="h-3.5 w-3.5" />
              <span>
                Chọn phân loại ({product.variants.length}):{" "}
                <span className="font-normal normal-case text-[#5C164E]/80">
                  {activeVariant?.name}
                </span>
              </span>
            </p>
            {isSingleSharedImageMultiVariant && (
              <p className="mt-1.5 inline-flex items-center gap-1.5 text-[11.5px] leading-snug text-[#5C164E]/75">
                <Info className="h-3.5 w-3.5 shrink-0 text-[#B65A42]" />
                <span>
                  Ảnh minh họa kiểu dáng chung — chọn phân loại để xem giá &amp;
                  quy cách
                </span>
              </p>
            )}
            <div className="liquid-glass-subcard mt-2.5 flex max-h-56 flex-wrap gap-2 overflow-y-auto p-3">
              {product.variants.map((variant, idx) => {
                const active = selectedVariantIdx === idx;
                const variantThumb = hasDistinctVariantImages
                  ? resolveVariantImage(variant)
                  : null;
                return (
                  <button
                    key={`${variant.id}-${idx}`}
                    type="button"
                    onClick={() => handleSelectVariant(idx)}
                    className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs transition-all ${
                      active
                        ? "border-[#5C164E] bg-[#5C164E] font-semibold text-white shadow-xs"
                        : "border-white/65 bg-white/35 text-[#5C164E] hover:bg-white/60"
                    }`}
                  >
                    {variantThumb ? (
                      <img
                        src={variantThumb}
                        alt={variant.name}
                        width={24}
                        height={24}
                        className={`h-6 w-6 shrink-0 rounded-md border object-cover ${
                          active ? "border-[#F4D186]" : "border-white/75"
                        }`}
                      />
                    ) : (
                      active && <Check className="h-3 w-3 shrink-0" />
                    )}
                    <span>{variant.name}</span>
                    <span
                      className={active ? "text-[#F4D186]" : "text-[#5C164E]/75"}
                    >
                      ({formatVND(variant.price)})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Packaging */}
          <div className="mt-5">
            <p className="text-xs font-bold uppercase tracking-wider text-[#5C164E]">
              Chọn gói quà &amp; phụ kiện kèm theo:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2">
              {product.packagingOptions.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedPkgIndex(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-semibold transition-colors ${
                    selectedPkgIndex === idx
                      ? "border-[#5C164E] bg-[#5C164E] text-white"
                      : "border-white/65 bg-white/30 text-[#5C164E] hover:bg-white/55"
                  }`}
                >
                  {selectedPkgIndex === idx && <Check className="h-3.5 w-3.5" />}
                  <span>
                    {opt.label}
                    {opt.extraPrice > 0
                      ? ` (+${formatVND(opt.extraPrice)})`
                      : ""}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Card Message */}
          <div className="mt-5">
            <div className="flex items-center justify-between">
              <label
                htmlFor="detail-card-note"
                className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#5C164E]"
              >
                <Gift className="h-3.5 w-3.5" />
                <span>Lời nhắn ghi trên thiệp miễn phí</span>
              </label>
              <span className="text-[11px] text-[#5C164E]/70">
                {cardMessage.length}/150
              </span>
            </div>
            <textarea
              id="detail-card-note"
              rows={2}
              maxLength={150}
              value={cardMessage}
              onChange={(e) => setCardMessage(e.target.value)}
              placeholder="Nhập lời chúc để DecoreX viết tay nắn nót lên thiệp tặng kèm giúp bạn nhé..."
              className="liquid-glass-input mt-2"
            />
          </div>

          {/* Quantity & Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-white/75 bg-white/35">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Giảm số lượng"
                className="flex h-12 w-11 items-center justify-center text-[#5C164E]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-bold text-[#5C164E]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Tăng số lượng"
                className="flex h-12 w-11 items-center justify-center text-[#5C164E]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleAdd(false)}
              className="btn-plum-solid flex flex-1 items-center justify-center gap-2 px-6 py-3.5 text-sm font-semibold"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Thêm vào giỏ ({formatVND(unitPrice * quantity)})</span>
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label="Lưu yêu thích"
              className={`inline-flex h-12 w-12 items-center justify-center rounded-full border transition-colors ${
                isLiked
                  ? "border-[#5C164E] bg-[#5C164E] text-white"
                  : "border-white/70 bg-white/35 text-[#5C164E] hover:bg-white/60"
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
            </button>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleAdd(true)}
              className="rounded-xl border border-[#5C164E]/55 bg-white/40 py-3 text-sm font-bold text-[#5C164E] hover:bg-white/70"
            >
              Mua ngay
            </button>
            <a
              href={SITE_CONFIG.zalo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/70 bg-white/30 py-3 text-sm font-semibold text-[#5C164E] hover:bg-white/60"
            >
              <MessageCircle className="h-4 w-4" />
              <span>Nhắn Zalo tư vấn mẫu này</span>
            </a>
          </div>

          <div className="liquid-glass-subcard mt-6 grid grid-cols-3 gap-2 p-3.5 text-center text-[11px] font-semibold text-[#5C164E]">
            <div className="flex flex-col items-center gap-1">
              <Truck className="h-4 w-4" />
              <span>Giao toàn quốc</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Gift className="h-4 w-4" />
              <span>Tặng thiệp viết tay</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4" />
              <span>Kiểm hàng trước</span>
            </div>
          </div>

          <Link
            href="/tu-mix-hoa"
            className="liquid-glass-subcard mt-4 flex items-center justify-between gap-3 px-4 py-3.5 transition-colors hover:bg-white/45"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#5C164E] text-[#DFAA3B]">
                <Wand2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#5C164E]">
                  Muốn tự phối từng nhành hoa &amp; màu giấy riêng?
                </p>
                <p className="text-[11px] text-[#5C164E]/80">
                  Mở Xưởng Tự Mix Bó Hoa Thật — xem giá từng cành tức thì!
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#5C164E]" />
          </Link>
        </div>
      </div>

      {/* Zoom Lightbox */}
      <ModalDialog
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        ariaLabel={`Xem phóng to ảnh ${product.name}`}
        variant="center"
      >
        <div className="relative p-3 sm:p-4">
          <button
            type="button"
            autoFocus
            onClick={() => setZoomOpen(false)}
            aria-label="Đóng ảnh phóng to"
            className="absolute right-5 top-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/75 bg-white/80 text-[#5C164E]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="relative overflow-hidden rounded-2xl bg-white/35">
            <img
              src={displayPhotoSrc}
              alt={`${product.name} — ${activeVariant?.name || `ảnh ${safePhotoIdx + 1}`}`}
              width={product.imageWidth || 1000}
              height={product.imageHeight || 1000}
              className="mx-auto max-h-[72dvh] w-full object-contain"
            />
            {albumImages.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevPhoto}
                  aria-label="Xem ảnh trước"
                  className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-white/80 text-[#5C164E]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextPhoto}
                  aria-label="Xem ảnh sau"
                  className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-white/80 text-[#5C164E]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#5C164E]">
            <span className="font-bold">
              {product.name}
              {albumImages.length > 1
                ? ` (${safePhotoIdx + 1}/${albumImages.length})`
                : ""}
            </span>
            <span className="font-semibold">
              Mã {product.code} • {formatVND(unitPrice)}
            </span>
          </div>
        </div>
      </ModalDialog>

      {/* Glass Detail Tabs */}
      <div className="glass-card mt-10 p-6 text-[#5C164E] sm:p-8">
        <div className="flex flex-wrap gap-2 border-b border-white/55 pb-4">
          {[
            { id: "desc", label: "Mô tả & Chất liệu" },
            { id: "care", label: "Hướng dẫn bảo quản đồ len" },
            { id: "reviews", label: `Đánh giá (${product.reviewCount})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                setActiveTab(tab.id as "desc" | "care" | "reviews")
              }
              className={`rounded-full px-5 py-2 text-xs font-semibold transition-colors ${
                activeTab === tab.id
                  ? "bg-[#5C164E] text-white"
                  : "border border-white/60 bg-white/30 text-[#5C164E] hover:bg-white/55"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 text-sm leading-relaxed text-[#5C164E]/88">
          {activeTab === "desc" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="font-display text-2xl font-bold italic text-[#5C164E]">
                  Chi tiết sản phẩm DecoreX
                </h2>
                <p className="mt-3">{product.shortDescription}</p>
                <p className="mt-3">
                  <strong className="text-[#5C164E]">Chất liệu:</strong>{" "}
                  {product.material}
                </p>
              </div>
              <div className="liquid-glass-subcard p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#5C164E]">
                  Thông số tham khảo
                </h3>
                <ul className="mt-3 space-y-2 text-xs">
                  <li>
                    <strong>Mã DecoreX:</strong> {product.code}
                  </li>
                  <li>
                    <strong>Quy cách:</strong> {product.sizeLabel}
                  </li>
                  <li>
                    <strong>Số phân loại:</strong> {product.variants.length} mẫu
                  </li>
                  <li>
                    <strong>Phù hợp dịp:</strong> {product.occasions.join(", ")}
                  </li>
                </ul>
              </div>
            </div>
          )}

          {activeTab === "care" && (
            <ul className="space-y-3">
              {product.careTips.map((tip, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#5C164E] text-xs font-bold text-white">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-3.5">
              <div className="liquid-glass-subcard p-4">
                <p className="font-bold text-[#5C164E]">
                  Ngọc Hân • TP. Hồ Chí Minh
                </p>
                <p className="mt-1 text-xs text-[#5C164E]/85">
                  Mũi móc đều đẹp cực kỳ, màu len ngoài đời ấm và dịu mắt đúng
                  như ảnh. DecoreX viết thiệp giúp mình rất có tâm!
                </p>
              </div>
              <div className="liquid-glass-subcard p-4">
                <p className="font-bold text-[#5C164E]">Minh Khôi • Hà Nội</p>
                <p className="mt-1 text-xs text-[#5C164E]/85">
                  Đóng hộp kỹ, ship ra tới nơi không hề bị móp cánh hoa. Nhiều
                  phân loại màu dễ chọn lắm ạ.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Related Products */}
      <section className="mt-12">
        <h2 className="font-display text-3xl font-bold italic text-[#5C164E]">
          Sản Phẩm Thường Mua Kèm Tại DecoreX
        </h2>
        <GoldenBrushFlourish variant="under-left" />
        <div className="mt-5 grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4">
          {complementary.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
  );
}
