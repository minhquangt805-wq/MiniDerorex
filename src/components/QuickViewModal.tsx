"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ImageOff, Minus, Plus, ShoppingBag, Star, X } from "lucide-react";
import { formatVND } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "./ModalDialog";

export function QuickViewModal() {
  const { quickViewProduct, closeQuickView, addToCart } = useStore();
  const [selectedVariantIdx, setSelectedVariantIdx] = useState(0);
  const [selectedPkgIndex, setSelectedPkgIndex] = useState(0);
  const [cardMessage, setCardMessage] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [photoIdx, setPhotoIdx] = useState(0);

  useEffect(() => {
    if (!quickViewProduct) return;
    setSelectedVariantIdx(0);
    setSelectedPkgIndex(0);
    setCardMessage("");
    setQuantity(1);
    setPhotoIdx(0);
  }, [quickViewProduct]);

  const gallery =
    quickViewProduct?.gallery && quickViewProduct.gallery.length > 0
      ? quickViewProduct.gallery
      : quickViewProduct
        ? [quickViewProduct.image]
        : [];
  const activeImg = gallery[Math.min(photoIdx, Math.max(0, gallery.length - 1))] || quickViewProduct?.image || "";

  const activeVariant =
    quickViewProduct?.variants[selectedVariantIdx] ||
    quickViewProduct?.variants[0];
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
        <div className="relative grid gap-6 p-5 sm:p-7 md:grid-cols-2">
          <button
            type="button"
            autoFocus
            onClick={closeQuickView}
            aria-label="Đóng cửa sổ xem nhanh"
            className="absolute right-4 top-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:text-[#4A193C]"
          >
            <X className="h-4 w-4" />
          </button>

          {/* Image + Multi-Photo Mini Strip */}
          <div className="space-y-2.5">
            <div className="aspect-square overflow-hidden rounded-2xl bg-[#F4ECE4] ring-1 ring-inset ring-[#4A193C]/6">
              {activeImg ? (
                <img
                  src={activeImg}
                  alt={quickViewProduct.name}
                  width={quickViewProduct.imageWidth || 800}
                  height={quickViewProduct.imageHeight || 800}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 px-4 text-center text-[#8F7484]">
                  <ImageOff className="h-8 w-8 text-[#7A3B63]/60" />
                  <span className="text-xs font-semibold text-[#6A495F]">
                    Chưa có ảnh gốc
                  </span>
                  <span className="text-[11px]">{quickViewProduct.code}</span>
                </div>
              )}
            </div>
            {gallery.length > 1 && (
              <div className="flex gap-1.5 overflow-x-auto pb-1">
                {gallery.map((src, idx) => (
                  <button
                    key={`${src}-${idx}`}
                    type="button"
                    onClick={() => setPhotoIdx(idx)}
                    aria-label={`Xem ảnh ${idx + 1}`}
                    className={`h-12 w-12 shrink-0 overflow-hidden rounded-lg border-2 bg-[#F4ECE4] ${
                      idx === photoIdx
                        ? "border-[#7A3B63]"
                        : "border-transparent opacity-70 hover:opacity-100"
                    }`}
                  >
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Info */}
          <div className="flex flex-col justify-between">
            <div>
              <span className="inline-block rounded-full bg-[#F2EBF5] px-3 py-1 text-[11px] font-medium text-[#7A3B63]">
                Mã {quickViewProduct.code} • {quickViewProduct.supplier}
              </span>
              <h2 className="font-display mt-2.5 pr-8 text-3xl font-bold leading-tight text-[#4A193C]">
                {quickViewProduct.name}
              </h2>

              <div className="mt-2 flex items-center gap-2 text-xs text-[#6A495F]">
                <div className="flex items-center gap-0.5 text-[#DDA53E]">
                  <Star className="h-3.5 w-3.5 fill-current" />
                  <span className="font-semibold text-[#4A193C]">
                    {quickViewProduct.rating.toFixed(1)}
                  </span>
                </div>
                <span>({quickViewProduct.reviewCount} đánh giá)</span>
                <span>•</span>
                <span>Đã bán {quickViewProduct.soldCount}</span>
              </div>

              <div className="mt-3 flex items-baseline gap-2.5">
                <span className="text-2xl font-bold text-[#4A193C]">
                  {formatVND(finalPrice)}
                </span>
                {activeVariant && (
                  <span className="text-xs text-[#7D8C75]">
                    (Kho còn {activeVariant.stock || "sẵn"} mẫu)
                  </span>
                )}
              </div>

              {/* Real DecoreX Variants Selector */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#4A193C]">
                  Chọn phân loại ({quickViewProduct.variants.length}):{" "}
                  <span className="font-normal text-[#7A3B63]">
                    {activeVariant?.name}
                  </span>
                </p>
                <div className="mt-2 flex max-h-32 flex-wrap gap-1.5 overflow-y-auto pr-1">
                  {quickViewProduct.variants.map((variant, idx) => (
                    <button
                      key={`${variant.id}-${idx}`}
                      type="button"
                      onClick={() => setSelectedVariantIdx(idx)}
                      className={`rounded-xl border px-2.5 py-1.5 text-[11.5px] transition-colors ${
                        selectedVariantIdx === idx
                          ? "border-[#4A193C] bg-[#4A193C] font-semibold text-[#FBF6F0]"
                          : "border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:border-[#7A3B63]"
                      }`}
                    >
                      {variant.name} • {formatVND(variant.price)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Packaging Option */}
              <div className="mt-4">
                <p className="text-xs font-semibold text-[#4A193C]">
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
                          ? "border-[#4A193C] bg-[#F2EBF5] font-semibold text-[#4A193C]"
                          : "border-[#EAE0D6] bg-[#FFFDFB] text-[#6A495F] hover:border-[#C9B3BF]"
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

              {/* Card message */}
              <div className="mt-3.5">
                <label
                  htmlFor="qv-card-note"
                  className="text-xs font-semibold text-[#4A193C]"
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
                  className="mt-1 w-full rounded-xl border border-[#EAE0D6] bg-[#FFFDFB] px-3 py-2 text-xs text-[#4A193C] focus:border-[#7A3B63] focus:outline-none"
                />
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center rounded-full border border-[#EAE0D6] bg-[#FFFDFB]">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Giảm số lượng"
                  className="flex h-10 w-10 items-center justify-center text-[#6A495F]"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="min-w-7 text-center text-sm font-semibold">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Tăng số lượng"
                  className="flex h-10 w-10 items-center justify-center text-[#6A495F]"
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
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-[#4A193C] px-5 py-3 text-xs font-semibold text-[#FBF6F0] hover:bg-[#36102B]"
              >
                <ShoppingBag className="h-4 w-4" />
                <span>Thêm vào giỏ hàng</span>
              </button>
            </div>

            <Link
              href={`/san-pham/${quickViewProduct.slug}`}
              onClick={closeQuickView}
              className="mt-3 text-center text-xs font-medium text-[#7A3B63] underline underline-offset-4 hover:text-[#4A193C]"
            >
              Xem trang chi tiết đầy đủ →
            </Link>
          </div>
        </div>
      )}
    </ModalDialog>
  );
}
