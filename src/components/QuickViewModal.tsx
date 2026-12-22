"use client";

import { VariantPhoto } from "@/components/VariantPhoto";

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
import { MAX_ORDER_LINE_QUANTITY, formatVND, productStockLabel } from "@/data/catalog";
import { useVariantGallery } from "@/lib/useVariantGallery";
import { useProductAvailability } from "@/lib/useProductAvailability";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "./ModalDialog";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart } = useStore();
  const available = useProductAvailability(quickViewProduct);
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [cardMessage, setCardMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const { album: gallery, src: activeImg, focus, activeVariant, selectedVariantIdx, handleSelectVariant,
    photoCaption, photoFailed, setFailedPhotoSrc, showNote: showPhotoNote, note, prevPhoto, nextPhoto } =
    useVariantGallery(quickViewProduct);

  useEffect(() => {
    if (!quickViewProduct) return;
    handleSelectVariant(0);
    setSelectedPkgIndex(0);
    setCardMessage("");
    setQuantity(1);
  }, [quickViewProduct, handleSelectVariant]);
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
              {activeImg && !photoFailed ? <VariantPhoto focus={focus}
                key={activeImg}
                src={activeImg}
                alt={`${quickViewProduct.name} — ${photoCaption}`}
                width={quickViewProduct.imageWidth || 800}
                height={quickViewProduct.imageHeight || 800}
                onError={() => {
                  if (activeImg) setFailedPhotoSrc(activeImg);
                }}
                className="h-full w-full object-contain"
              /> : <div className="grid h-full place-items-center p-4 text-center text-sm text-[#5C164E]">
                Chưa tải được ảnh sản phẩm
              </div>}
              {activeImg && !photoFailed && (!focus || focus[1] < 74) && (
                <div className="pointer-events-none absolute bottom-2.5 left-2.5 max-w-[85%]">
                  <span className="inline-flex max-w-full items-center gap-1.5 rounded-full border border-white/75 bg-white/82 px-2.5 py-1 text-[10.5px] font-semibold text-[#5C164E] shadow-xs backdrop-blur-md">
                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B65A42]" />
                    <span className="truncate">{photoCaption}</span>
                  </span>
                </div>
              )}
              {gallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevPhoto}
                    aria-label="Ảnh trước"
                    style={focus && focus[1] >= 33 && focus[1] <= 67 ? { top: "24%" } : undefined}
                    className="absolute left-2.5 top-1/2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/75 bg-white/70 text-[#5C164E] backdrop-blur-md hover:bg-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextPhoto}
                    aria-label="Ảnh tiếp theo"
                    style={focus && focus[1] >= 33 && focus[1] <= 67 ? { top: "24%" } : undefined}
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
                    {productStockLabel(available, activeVariant.stock)}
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
                {showPhotoNote && (
                  <p className="mt-1 inline-flex items-center gap-1 text-[11px] leading-snug text-[#5C164E]/75">
                    <Info className="h-3 w-3 shrink-0 text-[#B65A42]" />
                    <span>
                      {note}
                    </span>
                  </p>
                )}
                <div className="mt-2 flex max-h-36 flex-wrap gap-1.5 overflow-y-auto pr-1">
                  {quickViewProduct.variants.map((variant, idx) => {
                    const active = selectedVariantIdx === idx;
                    const thumb = variant.image;
                    return (
                      <button
                        key={`${variant.id}-${idx}`}
                        type="button"
                        aria-pressed={active}
                        onClick={() => handleSelectVariant(idx)}
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11.5px] transition-colors ${
                          active
                            ? "border-[#5C164E] bg-[#5C164E] font-semibold text-white"
                            : "border-white/65 bg-white/35 text-[#5C164E] hover:bg-white/60"
                        }`}
                      >
                        {thumb ? (
                          <VariantPhoto thumbnail focus={variant.imageFocus}
                            src={thumb}
                            alt=""
                            loading="lazy"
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
                      aria-pressed={selectedPkgIndex === idx}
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
                  onClick={() => setQuantity((q) => Math.min(MAX_ORDER_LINE_QUANTITY, q + 1))}
                  disabled={quantity >= MAX_ORDER_LINE_QUANTITY}
                  aria-label="Tăng số lượng"
                  className="flex h-10 w-10 items-center justify-center text-[#5C164E]"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!available) return;
                  addToCart({
                    product: { ...quickViewProduct, inStock: available },
                    variantId: activeVariant?.id,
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
                disabled={!available}
                className="btn-plum-solid flex flex-1 items-center justify-center gap-2 px-5 py-3 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>{available ? "Thêm vào giỏ hàng" : "Tạm hết hàng"}</span>
              </button>
            </div>

            <Link
              href={`/san-pham/${quickViewProduct.slug}?mau=${encodeURIComponent(activeVariant?.id || "")}`}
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
