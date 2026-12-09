"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Info,
  Minus,
  Plus,
  ShoppingBag,
  Star,
  X,
} from "lucide-react";
import { ProductVariant, formatVND } from "@/data/catalog";
import { FALLBACK_STUDIO_IMAGE } from "@/lib/productImages";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "./ModalDialog";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [cardMessage, setCardMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [photoIdx, setPhotoIdx] = useState(0);
  const [variantPhotoOverride, setVariantPhotoOverride] = useState<string | null>(
    null
  );
  const [failedPhotoSrc, setFailedPhotoSrc] = useState<string | null>(null);

  const rawGallery =
    quickViewProduct?.gallery && quickViewProduct.gallery.length > 0
      ? quickViewProduct.gallery.filter(Boolean)
      : quickViewProduct?.image
        ? [quickViewProduct.image]
        : [];
  const hdOnly = rawGallery.filter((u) => u.includes("/images/decorex/hd/"));
  const isHdProduct = hdOnly.length > 0;
  const isApprovedVariantPhoto = (image: string) =>
    image.includes("/images/decorex/hd/") ||
    image.includes("/images/decorex/partner-originals/") ||
    image.includes("/images/decorex/enhanced/detail/originals_hd_and_album/");
  const resolveVariantImage = (v: ProductVariant | undefined): string | null => {
    if (!v?.image) return null;
    if (isHdProduct && !isApprovedVariantPhoto(v.image)) return null;
    return v.image;
  };

  const gallery = [...(isHdProduct ? hdOnly : rawGallery)];
  if (quickViewProduct) {
    for (const v of quickViewProduct.variants) {
      const vImg = resolveVariantImage(v);
      if (vImg && !gallery.includes(vImg)) {
        gallery.push(vImg);
      }
    }
  }

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedVariantIdx(0);
    setSelectedPkgIndex(0);
    setCardMessage("");
    setQuantity(1);
    setVariantPhotoOverride(null);
    setFailedPhotoSrc(null);
    const firstVarImg = quickViewProduct.variants[0]?.image;
    const rawGal =
      quickViewProduct.gallery && quickViewProduct.gallery.length > 0
        ? quickViewProduct.gallery.filter(Boolean)
        : quickViewProduct.image
          ? [quickViewProduct.image]
          : [];
    const hdGal = rawGal.filter((u) => u.includes("/images/decorex/hd/"));
    const isHd = hdGal.length > 0;
    const initGal = [...(isHd ? hdGal : rawGal)];
    for (const v of quickViewProduct.variants) {
      if (
        v.image &&
        (!isHd || isApprovedVariantPhoto(v.image)) &&
        !initGal.includes(v.image)
      ) {
        initGal.push(v.image);
      }
    }
    const validFirstVarImg =
      firstVarImg && (!isHd || isApprovedVariantPhoto(firstVarImg))
        ? firstVarImg
        : null;
    const matchIdx = validFirstVarImg ? initGal.indexOf(validFirstVarImg) : -1;
    setPhotoIdx(matchIdx >= 0 ? matchIdx : 0);
  }, [quickViewProduct]);

  const primaryCover = gallery[0] || quickViewProduct?.image || "";
  const uniqueVariantImages = new Set(
    (quickViewProduct?.variants || [])
      .map((v) => resolveVariantImage(v) || primaryCover)
      .filter(Boolean)
  );
  const hasDistinctVariantImages = uniqueVariantImages.size > 1;
  const isSingleSharedImageMultiVariant =
    (quickViewProduct?.variants.length || 0) > 1 && !hasDistinctVariantImages;

  const activeImg =
    variantPhotoOverride ||
    gallery[Math.min(photoIdx, Math.max(0, gallery.length - 1))] ||
    quickViewProduct?.image ||
    "";
  const displayImg =
    activeImg && failedPhotoSrc !== activeImg
      ? activeImg
      : FALLBACK_STUDIO_IMAGE;

  const activeVariant =
    quickViewProduct?.variants[selectedVariantIdx] ||
    quickViewProduct?.variants[0];

  const handleSelectVariant = (idx: number) => {
    setSelectedVariantIdx(idx);
    setFailedPhotoSrc(null);
    const chosen = quickViewProduct?.variants[idx];
    const vImg = resolveVariantImage(chosen);
    if (vImg) {
      const matchIdx = gallery.indexOf(vImg);
      if (matchIdx >= 0) {
        setPhotoIdx(matchIdx);
        setVariantPhotoOverride(null);
      } else {
        setVariantPhotoOverride(vImg);
      }
    } else {
      setVariantPhotoOverride(null);
      setPhotoIdx(0);
    }
  };
  const pkg =
    quickViewProduct?.packagingOptions[selectedPkgIndex] ||
    quickViewProduct?.packagingOptions[0];
  const basePrice = activeVariant?.price ?? quickViewProduct?.price ?? 0;
  const finalPrice = basePrice + (pkg?.extraPrice || 0);

  return (
    <ModalDialog
      open={Boolean(quickViewProduct)}
      onClose={closeQuickView}
      ariaLabel={
        quickViewProduct
          ? `Xem nhanh ${quickViewProduct.name}`
          : "Xem nhanh sản phẩm"
      }
      variant="center"
    >
      {quickViewProduct && (
        <div className="relative grid gap-6 p-5 text-[#5C164E] sm:p-7 md:grid-cols-2">
          <button
            type="button"
            autoFocus
            onClick={closeQuickView}
            aria-label="Đóng cửa sổ xem nhanh"
            className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/70 bg-white/45 text-[#5C164E] hover:bg-white/75"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="space-y-2.5">
            <div className="relative aspect-square overflow-hidden rounded-[18px] border border-white/65 bg-white/35">
              <img
                key={displayImg}
                src={displayImg}
                alt={`${quickViewProduct.name}${activeVariant ? ` — ${activeVariant.name}` : ""}`}
                width={quickViewProduct.imageWidth || 800}
                height={quickViewProduct.imageHeight || 800}
                onError={() => {
                  if (activeImg) setFailedPhotoSrc(activeImg);
                }}
                className="h-full w-full object-cover"
              />
              {activeImg && activeVariant && (
                <div className="pointer-events-none absolute bottom-2.5 left-2.5 max-w-[85%]">
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/75 bg-white/82 px-2.5 py-1 text-[10.5px] font-semibold text-[#5C164E] shadow-xs backdrop-blur-md">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B65A42]" />
                    <span className="truncate">{activeVariant.name}</span>
                  </span>
                </div>
              )}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setVariantPhotoOverride(null);
                      setFailedPhotoSrc(null);
                      setPhotoIdx(
                        (i) => (i - 1 + gallery.length) % gallery.length
                      );
                    }}
                    aria-label="Ảnh trước"
                    className="absolute left-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-white/70 text-[#5C164E] backdrop-blur-md hover:bg-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setVariantPhotoOverride(null);
                      setFailedPhotoSrc(null);
                      setPhotoIdx((i) => (i + 1) % gallery.length);
                    }}
                    aria-label="Ảnh tiếp theo"
                    className="absolute right-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-white/70 text-[#5C164E] backdrop-blur-md hover:bg-white"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <span className="inline-block rounded-full border border-white/65 bg-white/35 px-3 py-1 text-[11px] font-semibold text-[#5C164E]">
                Mã {quickViewProduct.code} • {quickViewProduct.supplier}
              </span>
              <h2 className="font-display mt-2.5 pr-8 text-3xl font-bold italic leading-tight text-[#5C164E]">
                {quickViewProduct.name}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-xs text-[#5C164E]/80">
                <div className="flex items-center gap-0.5 text-[#DFAA3B]">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="font-semibold text-[#5C164E]">
                    {quickViewProduct.rating.toFixed(1)}
                  </span>
                </div>
                <span>({quickViewProduct.reviewCount} đánh giá)</span>
                <span>•</span>
                <span>Đã bán {quickViewProduct.soldCount}</span>
              </div>

              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-[#5C164E]">
                  {formatVND(finalPrice)}
                </span>
                {activeVariant && (
                  <span className="text-xs font-medium text-[#3D5A35]">
                    (Kho còn {activeVariant.stock || "sẵn"} mẫu)
                  </span>
                )}
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-[#5C164E]">
                  Chọn phân loại ({quickViewProduct.variants.length}):{" "}
                  <span className="font-normal text-[#5C164E]/80">
                    {activeVariant?.name}
                  </span>
                </p>
                {isSingleSharedImageMultiVariant && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] leading-snug text-[#5C164E]/75">
                    <Info className="h-3 w-3 shrink-0 text-[#B65A42]" />
                    <span>
                      Ảnh minh họa kiểu dáng chung — chọn phân loại để xem giá
                      &amp; quy cách
                    </span>
                  </p>
                )}
                <div className="mt-2 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pr-1">
                  {quickViewProduct.variants.map((variant, idx) => {
                    const active = selectedVariantIdx === idx;
                    const thumb = hasDistinctVariantImages
                      ? resolveVariantImage(variant)
                      : null;
                    return (
                      <button
                        key={`${variant.id}-${idx}`}
                        type="button"
                        onClick={() => handleSelectVariant(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] transition-colors ${
                          active
                            ? "border-[#5C164E] bg-[#5C164E] font-semibold text-white"
                            : "border-white/65 bg-white/35 text-[#5C164E] hover:bg-white/60"
                        }`}
                      >
                        {thumb ? (
                          <img
                            src={thumb}
                            alt={variant.name}
                            width={20}
                            height={20}
                            className="h-5 w-5 shrink-0 rounded object-cover"
                          />
                        ) : (
                          active && <Check className="h-3 w-3 shrink-0" />
                        )}
                        <span>
                          {variant.name} • {formatVND(variant.price)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="mt-4">
                <p className="text-xs font-semibold text-[#5C164E]">
                  Gói quà &amp; phụ kiện kèm theo:
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {quickViewProduct.packagingOptions.map((opt, idx) => (
                    <button
                      key={opt.label}
                      type="button"
                      onClick={() => setSelectedPkgIndex(idx)}
                      className={`rounded-full border px-3 py-1 text-[11.5px] transition-colors ${
                        selectedPkgIndex === idx
                          ? "border-[#5C164E] bg-[#5C164E] font-semibold text-white"
                          : "border-white/65 bg-white/35 text-[#5C164E] hover:bg-white/60"
                      }`}
                    >
                      {opt.label}
                      {opt.extraPrice > 0
                        ? ` (+${formatVND(opt.extraPrice)})`
                        : ""}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-3.5">
                <label
                  htmlFor="qv-card-note"
                  className="text-xs font-semibold text-[#5C164E]"
                >
                  Lời nhắn viết thiệp miễn phí (tùy chọn)
                </label>
                <textarea
                  id="qv-card-note"
                  rows={2}
                  maxLength={150}
                  value={cardMessage}
                  onChange={(e) => setCardMessage(e.target.value)}
                  placeholder="Chúc mừng sinh nhật bạn nhé..."
                  className="liquid-glass-input mt-1 !py-2 !text-xs"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-white/75 bg-white/40">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="flex h-10 w-10 items-center justify-center text-[#5C164E]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-7 text-center text-sm font-bold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Tăng số lượng"
                  className="flex h-10 w-10 items-center justify-center text-[#5C164E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  addToCart({
                    product: quickViewProduct,
                    variantName: activeVariant?.name,
                    variantPrice: activeVariant?.price,
                    packagingLabel: pkg?.label,
                    extraPrice: pkg?.extraPrice,
                    cardMessage,
                    quantity,
                    openDrawer: true,
                  });
                  closeQuickView();
                }}
                className="btn-plum-solid flex flex-1 items-center justify-center gap-2 px-5 py-3 text-xs font-semibold"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Thêm vào giỏ hàng</span>
              </button>
            </div>

            <Link
              href={`/san-pham/${quickViewProduct.slug}`}
              onClick={closeQuickView}
              className="mt-3 text-center text-xs font-semibold text-[#5C164E] underline underline-offset-4 hover:opacity-80"
            >
              Xem trang chi tiết đầy đủ →
            </Link>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
