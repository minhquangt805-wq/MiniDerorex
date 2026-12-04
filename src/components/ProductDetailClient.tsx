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
  ImageOff,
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
  PRODUCTS,
  Product,
  SITE_CONFIG,
  formatVND,
  getCategoryById,
} from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ProductCard } from "./ProductCard";
import { ModalDialog } from "./ModalDialog";

export function ProductDetailClient({ product }: { product: Product }) {
  const router = useRouter();
  const { addToCart, toggleWishlist, wishlist } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [cardMessage, setCardMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [activeTab, setActiveTab] = useState<"desc" | "care" | "reviews">(
    "desc"
  );

  const albumImages =
    product.gallery && product.gallery.length > 0
      ? product.gallery.filter(Boolean)
      : product.image
        ? [product.image]
        : [];
  const hasPhoto = albumImages.length > 0 && product.imageQuality !== "missing";
  const safePhotoIdx = Math.min(activePhotoIdx, Math.max(0, albumImages.length - 1));
  const activePhotoSrc = albumImages[safePhotoIdx] || "";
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

  const prevPhoto = () =>
    setActivePhotoIdx((i) => (i - 1 + albumImages.length) % albumImages.length);
  const nextPhoto = () =>
    setActivePhotoIdx((i) => (i + 1) % albumImages.length);

  const isLiked = wishlist.includes(product.id);
  const category = getCategoryById(product.categoryId);
  const activeVariant =
    product.variants[selectedVariantIdx] || product.variants[0];
  const pkg =
    product.packagingOptions[selectedPkgIndex] || product.packagingOptions[0];
  const unitPrice = (activeVariant?.price ?? product.price) + (pkg?.extraPrice || 0);

  const complementary = PRODUCTS.filter(
    (p) => p.id !== product.id && p.hasRealImage
  )
    .sort((a, b) => {
      const qa =
        a.imageQuality === "hd" ? 3 : a.imageQuality === "high" ? 2 : 1;
      const qb =
        b.imageQuality === "hd" ? 3 : b.imageQuality === "high" ? 2 : 1;
      if (qa !== qb) return qb - qa;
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
    <div className="decorex-scene decorex-product">
    <div className="mx-auto max-w-[1440px] px-4 pb-10 pt-24 sm:px-6">
      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-2 text-xs text-[#8F7484]"
      >
        <Link href="/" className="hover:text-[#4A193C]">
          Trang chủ
        </Link>
        <span>/</span>
        <Link href="/san-pham" className="hover:text-[#4A193C]">
          Sản phẩm DecoreX
        </Link>
        {category && (
          <>
            <span>/</span>
            <Link
              href={`/san-pham?danh-muc=${category.slug}`}
              className="hover:text-[#4A193C]"
            >
              {category.shortName}
            </Link>
          </>
        )}
        <span>/</span>
        <span className="font-medium text-[#4A193C]">{product.name}</span>
      </nav>

      {/* Main 2-Column Showcase */}
      <div className="grid gap-10 lg:grid-cols-12">
        {/* Left Multi-Photo Album Showcase with Click-to-Zoom Lightbox */}
        <div className="lg:col-span-7">
          <div className="decorex-product-gallery sticky top-6 space-y-3">
            <div className="decorex-product-main overflow-hidden rounded-3xl border border-white/65 bg-[#F4ECE4]">
              <div className="group relative aspect-square w-full overflow-hidden bg-[#F4ECE4]">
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
                    className={`block h-full w-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7A3B63] ${
                      canZoom ? "cursor-zoom-in" : "cursor-default"
                    }`}
                  >
                    <img
                      src={activePhotoSrc}
                      alt={`${product.name} — ảnh ${safePhotoIdx + 1}`}
                      width={product.imageWidth || 1000}
                      height={product.imageHeight || 1000}
                      fetchPriority="high"
                      className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                    />
                  </button>
                ) : (
                  <div className="flex h-full w-full flex-col items-center justify-center gap-3 px-6 text-center text-[#8F7484]">
                    <ImageOff className="h-12 w-12 text-[#7A3B63]/60" />
                    <div>
                      <p className="font-display text-2xl font-bold text-[#4A193C]">
                        Chưa có ảnh sản phẩm gốc
                      </p>
                      <p className="mt-1 text-xs text-[#6A495F]">
                        Mã {product.code} đang chờ bổ sung ảnh thật từ nhà cung
                        cấp ({product.supplier}).
                      </p>
                    </div>
                  </div>
                )}

                {/* Honest Native Resolution / Photo Counter Badge */}
                <div className="pointer-events-none absolute left-3.5 top-3.5 flex items-center gap-1.5">
                  {isNativeHighRes && product.imageWidth && product.imageHeight && (
                    <span className="rounded-full bg-[#FFFDFB]/92 px-2.5 py-1 text-[10.5px] font-bold text-[#4A193C] shadow-xs ring-1 ring-[#DDD0D8]">
                      Ảnh gốc HD {product.imageWidth}×{product.imageHeight}
                    </span>
                  )}
                  {isEnhancedPhoto && product.imageWidth && product.imageHeight && (
                    <span className="rounded-full bg-[#FFFDFB]/92 px-2.5 py-1 text-[10.5px] font-medium text-[#6A495F] shadow-xs ring-1 ring-[#DDD0D8]">
                      Ảnh thật tăng nét • {product.imageWidth}×{product.imageHeight}
                    </span>
                  )}
                  {isLowResThumb && product.imageWidth && product.imageHeight && (
                    <span className="rounded-full bg-[#FFFDFB]/94 px-2.5 py-1 text-[10.5px] font-medium text-[#7A3B63] shadow-xs ring-1 ring-[#DDD0D8]">
                      Ảnh nhỏ từ Excel ({product.imageWidth}×{product.imageHeight}px)
                    </span>
                  )}
                  {albumImages.length > 1 && (
                    <span className="rounded-full bg-[#4A193C]/80 px-2.5 py-1 text-[10.5px] font-semibold text-[#FBF6F0] backdrop-blur-xs">
                      {safePhotoIdx + 1} / {albumImages.length}
                    </span>
                  )}
                </div>

                {/* Album Prev / Next Arrows */}
                {albumImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevPhoto}
                      aria-label="Ảnh trước"
                      className="absolute left-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB]/90 text-[#4A193C] shadow-md backdrop-blur-xs transition-transform hover:scale-105 hover:bg-[#FFFDFB]"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={nextPhoto}
                      aria-label="Ảnh tiếp theo"
                      className="absolute right-3 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB]/90 text-[#4A193C] shadow-md backdrop-blur-xs transition-transform hover:scale-105 hover:bg-[#FFFDFB]"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                )}

                {canZoom && (
                  <button
                    type="button"
                    onClick={() => setZoomOpen(true)}
                    className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#4A193C]/82 px-3.5 py-1.5 text-xs font-semibold text-[#FBF6F0] shadow-md backdrop-blur-xs transition-transform hover:scale-105"
                  >
                    <ZoomIn className="h-3.5 w-3.5 text-[#F1C978]" />
                    <span>{isNativeHighRes ? "Phóng to ảnh HD" : "Phóng to ảnh"}</span>
                  </button>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-[#EAE0D6] bg-[#FFFDFB] px-4 py-3 text-xs text-[#6A495F]">
                <span>
                  Mã sản phẩm:{" "}
                  <strong className="text-[#4A193C]">{product.code}</strong>
                </span>
                <span>Xưởng: {product.supplier}</span>
              </div>
            </div>

            {/* Interactive Album Thumbnail Strip (when multiple clean WebP photos exist) */}
            {albumImages.length > 1 && (
              <div className="decorex-product-thumbs grid grid-cols-5 gap-2 sm:grid-cols-6">
                {albumImages.map((src, idx) => {
                  const active = idx === safePhotoIdx;
                  return (
                    <button
                      key={`${src}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      aria-label={`Xem ảnh ${idx + 1} của ${product.name}`}
                      aria-current={active ? "true" : undefined}
                      className={`relative aspect-square overflow-hidden rounded-xl border-2 bg-[#F4ECE4] transition-all ${
                        active
                          ? "border-[#7A3B63] shadow-sm ring-2 ring-[#7A3B63]/25"
                          : "border-transparent opacity-75 hover:border-[#DDD0D8] hover:opacity-100"
                      }`}
                    >
                      <img
                        src={src}
                        alt={`${product.name} góc chụp ${idx + 1}`}
                        width={160}
                        height={160}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Right Controls */}
        <div className="decorex-purchase-panel liquid-glass-card p-5 sm:p-7 lg:col-span-5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F2EBF5] px-3.5 py-1 text-xs font-medium text-[#7A3B63]">
            <Sparkles className="h-3.5 w-3.5 text-[#7A3B63]" />
            <span>{product.leadTimeNote}</span>
          </span>

          <h1 className="font-display mt-3 text-4xl font-bold italic leading-tight text-[#4A193C] sm:text-5xl">
            {product.name}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-[#6A495F]">
            <div className="flex items-center gap-1 text-[#DDA53E]">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-current" />
              ))}
              <span className="ml-1 font-semibold text-[#4A193C]">
                {product.rating.toFixed(1)}
              </span>
            </div>
            <span>({product.reviewCount} đánh giá)</span>
            <span>•</span>
            <span>Đã bán {product.soldCount}</span>
          </div>

          <div className="mt-5 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-bold text-[#4A193C]">
              {formatVND(unitPrice)}
            </span>
            {product.originalPrice && (
              <span className="text-base text-[#8F7484] line-through">
                {formatVND(product.originalPrice)}
              </span>
            )}
            {activeVariant && (
              <span className="rounded-full bg-[#7D8C75]/15 px-3 py-0.5 text-xs font-medium text-[#54664D]">
                {activeVariant.stock > 0
                  ? `Còn ${activeVariant.stock} sản phẩm`
                  : "Nhận móc theo đơn"}
              </span>
            )}
          </div>

          <p className="mt-4 text-sm leading-relaxed text-[#6A495F]">
            {product.shortDescription}
          </p>

          {/* Real DecoreX Variants Selector */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4A193C]">
                <Layers className="h-3.5 w-3.5 text-[#7A3B63]" />
                <span>
                  Chọn phân loại ({product.variants.length}):{" "}
                  <span className="font-normal normal-case text-[#7A3B63]">
                    {activeVariant?.name}
                  </span>
                </span>
              </p>
            </div>
            <div className="decorex-variant-group mt-2.5 flex max-h-48 flex-wrap gap-2 overflow-y-auto rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-3">
              {product.variants.map((variant, idx) => {
                const active = selectedVariantIdx === idx;
                return (
                  <button
                    key={`${variant.id}-${idx}`}
                    type="button"
                    onClick={() => setSelectedVariantIdx(idx)}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs transition-all ${
                      active
                        ? "border-[#4A193C] bg-[#4A193C] font-semibold text-[#FBF6F0] shadow-xs"
                        : "border-[#EAE0D6] bg-[#FBF6F0] text-[#6A495F] hover:border-[#7A3B63] hover:text-[#4A193C]"
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    <span>{variant.name}</span>
                    <span
                      className={active ? "text-[#F1C978]" : "text-[#8F7484]"}
                    >
                      ({formatVND(variant.price)})
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Packaging / Add-on */}
          <div className="mt-6">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#4A193C]">
              Chọn gói quà &amp; phụ kiện kèm theo:
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {product.packagingOptions.map((opt, idx) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setSelectedPkgIndex(idx)}
                  className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs transition-colors ${
                    selectedPkgIndex === idx
                      ? "border-[#4A193C] bg-[#F2EBF5] font-semibold text-[#4A193C]"
                      : "border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:border-[#7A3B63]"
                  }`}
                >
                  {selectedPkgIndex === idx && (
                    <Check className="h-3.5 w-3.5 text-[#7A3B63]" />
                  )}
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

          {/* Free Handwritten Card Message */}
          <div className="mt-6">
            <div className="flex items-center justify-between">
              <label
                htmlFor="detail-card-note"
                className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#4A193C]"
              >
                <Gift className="h-3.5 w-3.5 text-[#7A3B63]" />
                <span>Lời nhắn ghi trên thiệp miễn phí</span>
              </label>
              <span className="text-[11px] text-[#8F7484]">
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
              className="mt-2 w-full rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] px-4 py-3 text-sm text-[#4A193C] placeholder:text-[#8F7484] focus:border-[#7A3B63] focus:outline-none"
            />
          </div>

          {/* Quantity & Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB]">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Giảm số lượng"
                className="flex h-12 w-11 items-center justify-center text-[#6A495F] hover:text-[#4A193C]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="min-w-8 text-center text-sm font-semibold text-[#4A193C]">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => q + 1)}
                aria-label="Tăng số lượng"
                className="flex h-12 w-11 items-center justify-center text-[#6A495F] hover:text-[#4A193C]"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleAdd(false)}
              className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4A193C] px-6 py-3.5 text-sm font-semibold text-[#FBF6F0] shadow-md transition-colors hover:bg-[#36102B]"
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
                  ? "border-[#7A3B63] bg-[#7A3B63]/10 text-[#7A3B63]"
                  : "border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:border-[#4A193C]"
              }`}
            >
              <Heart className={`h-5 w-5 ${isLiked ? "fill-current" : ""}`} />
            </button>
          </div>

          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => handleAdd(true)}
              className="rounded-full border border-[#4A193C] bg-[#FFFDFB] py-3 text-sm font-semibold text-[#4A193C] transition-colors hover:bg-[#F2EBF5]"
            >
              Mua ngay
            </button>
            <a
              href={SITE_CONFIG.zalo}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#DDD0D8] bg-[#F4ECE4] py-3 text-sm font-medium text-[#6A495F] transition-colors hover:border-[#7A3B63] hover:text-[#4A193C]"
            >
              <MessageCircle className="h-4 w-4 text-[#7A3B63]" />
              <span>Nhắn Zalo tư vấn mẫu này</span>
            </a>
          </div>

          {/* Trust notes */}
          <div className="mt-6 grid grid-cols-3 gap-2 rounded-2xl border border-[#EAE0D6] bg-[#F4ECE4]/70 p-3.5 text-center text-[11px] text-[#6A495F]">
            <div className="flex flex-col items-center gap-1">
              <Truck className="h-4 w-4 text-[#7A3B63]" />
              <span>Giao toàn quốc</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <Gift className="h-4 w-4 text-[#7A3B63]" />
              <span>Tặng thiệp viết tay</span>
            </div>
            <div className="flex flex-col items-center gap-1">
              <ShieldCheck className="h-4 w-4 text-[#7A3B63]" />
              <span>Kiểm hàng trước</span>
            </div>
          </div>

          {/* Custom Bouquet Studio Cross-Promo */}
          <Link
            href="/dat-theo-yeu-cau"
            className="mt-4 flex items-center justify-between gap-3 rounded-2xl border border-[#DDD0D8] bg-gradient-to-r from-[#FAF4EB] to-[#F3E8D8] px-4 py-3.5 transition-colors hover:border-[#7A3B63]"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#4A193C] text-[#F1C978]">
                <Wand2 className="h-4 w-4" />
              </span>
              <div>
                <p className="text-xs font-bold text-[#4A193C]">
                  Muốn tự phối từng nhành hoa &amp; màu giấy riêng?
                </p>
                <p className="text-[11px] text-[#6A495F]">
                  Mở Xưởng Tự Mix Bó Hoa Thật — xem giá từng cành tức thì!
                </p>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 shrink-0 text-[#7A3B63]" />
          </Link>
        </div>
      </div>

      {/* Full-Resolution Image Zoom Lightbox with Album Navigation */}
      <ModalDialog
        open={zoomOpen}
        onClose={() => setZoomOpen(false)}
        ariaLabel={`Xem phóng to ảnh ${product.name}`}
        variant="center"
      >
        <div className="relative bg-[#FFFDFB] p-3 sm:p-4">
          <button
            type="button"
            autoFocus
            onClick={() => setZoomOpen(false)}
            aria-label="Đóng ảnh phóng to"
            className="absolute right-5 top-5 z-20 inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB]/95 text-[#4A193C] shadow-md hover:bg-[#F2EBF5]"
          >
            <X className="h-5 w-5" />
          </button>
          <div className="relative overflow-hidden rounded-2xl bg-[#F4ECE4]">
            <img
              src={activePhotoSrc}
              alt={`${product.name} — ảnh ${safePhotoIdx + 1}`}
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
                  className="absolute left-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB]/95 text-[#4A193C] shadow-md hover:bg-[#F2EBF5]"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextPhoto}
                  aria-label="Xem ảnh sau"
                  className="absolute right-3 top-1/2 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB]/95 text-[#4A193C] shadow-md hover:bg-[#F2EBF5]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 px-1 text-xs text-[#6A495F]">
            <span className="font-semibold text-[#4A193C]">
              {product.name}
              {albumImages.length > 1
                ? ` (${safePhotoIdx + 1}/${albumImages.length})`
                : ""}
            </span>
            <span>
              Mã {product.code} • {formatVND(unitPrice)}
            </span>
          </div>
        </div>
      </ModalDialog>

      {/* Detail Tabs */}
      <div className="mt-14 rounded-3xl border border-[#EAE0D6] bg-[#FFFDFB] p-6 sm:p-8">
        <div className="flex flex-wrap gap-2 border-b border-[#EAE0D6] pb-4">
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
                  ? "bg-[#4A193C] text-[#FBF6F0]"
                  : "bg-[#F4ECE4] text-[#6A495F] hover:text-[#4A193C]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="mt-6 text-sm leading-relaxed text-[#6A495F]">
          {activeTab === "desc" && (
            <div className="grid gap-6 md:grid-cols-2">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#4A193C]">
                  Chi tiết sản phẩm DecoreX
                </h2>
                <p className="mt-3">{product.shortDescription}</p>
                <p className="mt-3">
                  <strong className="text-[#4A193C]">Chất liệu:</strong>{" "}
                  {product.material}
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4ECE4] p-5">
                <h3 className="text-xs font-bold uppercase tracking-wider text-[#4A193C]">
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
                  <span className="mt-1 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#F2EBF5] text-xs font-bold text-[#7A3B63]">
                    {idx + 1}
                  </span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          )}

          {activeTab === "reviews" && (
            <div className="space-y-4">
              <div className="rounded-2xl bg-[#F4ECE4] p-4">
                <p className="font-semibold text-[#4A193C]">
                  Ngọc Hân • TP. Hồ Chí Minh
                </p>
                <p className="mt-1 text-xs text-[#6A495F]">
                  Mũi móc đều đẹp cực kỳ, màu len ngoài đời ấm và dịu mắt đúng
                  như ảnh. DecoreX viết thiệp giúp mình rất có tâm!
                </p>
              </div>
              <div className="rounded-2xl bg-[#F4ECE4] p-4">
                <p className="font-semibold text-[#4A193C]">
                  Minh Khôi • Hà Nội
                </p>
                <p className="mt-1 text-xs text-[#6A495F]">
                  Đóng hộp kỹ, ship ra tới nơi không hề bị móp cánh hoa. Nhiều
                  phân loại màu dễ chọn lắm ạ.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Cross-sell */}
      <section className="mt-16">
        <h2 className="font-display text-3xl font-bold text-[#4A193C]">
          Sản Phẩm Thường Mua Kèm Tại DecoreX
        </h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {complementary.map((item) => (
            <ProductCard key={item.id} product={item} />
          ))}
        </div>
      </section>
    </div>
    </div>
  );
}
