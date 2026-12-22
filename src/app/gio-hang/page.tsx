"use client";

import { VariantPhoto } from "@/components/VariantPhoto";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag } from "lucide-react";
import { COUPONS, MAX_ORDER_LINE_QUANTITY, formatVND } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { GoldenBrushFlourish } from "@/components/GoldenBrushFlourish";

export default function CartPage() {
  const { cart, cartSubtotal, updateQuantity, removeFromCart, showToast } =
    useStore();
  const [showCouponBox, setShowCouponBox] = useState(false);
  const [couponInput, setCouponInput] = useState("");
  const [appliedCode, setAppliedCode] = useState<string | null>(null);

  const appliedCoupon = appliedCode ? COUPONS[appliedCode] : null;
  const discount =
    appliedCoupon?.type === "percent"
      ? Math.round((cartSubtotal * appliedCoupon.value) / 100)
      : 0;
  const displayedSubtotal = Math.max(0, cartSubtotal - discount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    const code = couponInput.trim().toUpperCase();
    if (COUPONS[code]) {
      setAppliedCode(code);
      showToast(`Đã áp dụng mã ${code}: ${COUPONS[code].label}`);
    } else {
      showToast("Mã ưu đãi chưa đúng — thử DECOREX10 nhé!");
    }
  };

  return (
    <div className="relative min-h-dvh pt-[92px] pb-14">
      <div className="mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
        {/* Centered Italic Playfair Display "Giỏ hàng" Flanked by Golden Brush Swirls */}
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <GoldenBrushFlourish variant="side-left" className="hidden sm:block" />
          <h1 className="font-display text-[44px] font-bold italic leading-none tracking-[-0.02em] text-[#5C164E] sm:text-[56px]">
            Giỏ hàng
          </h1>
          <GoldenBrushFlourish variant="side-right" className="hidden sm:block" />
        </div>

        {cart.length === 0 ? (
          <div className="glass-card mx-auto mt-8 max-w-[540px] px-6 py-12 text-center sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/75 bg-white/40 text-[#5C164E]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-3xl font-bold italic text-[#5C164E]">
              Giỏ hàng đang trống
            </h2>
            <p className="mt-2 text-sm text-[#5C164E]/80">
              Ghé cửa hàng chọn một bó hoa len không tàn hoặc tự tay mix bó hoa
              riêng tại xưởng DecoreX nhé!
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/san-pham"
                className="btn-plum-solid inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
              >
                <span>Khám phá cửa hàng</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/tu-mix-hoa"
                className="rounded-xl border border-white/75 bg-white/40 px-5 py-3 text-sm font-semibold text-[#5C164E] hover:bg-white/70"
              >
                Tự mix bó hoa
              </Link>
            </div>
          </div>
        ) : (
          /* Exact Side-by-Side 2-Column Grid from md: (768px+) */
          <div className="mt-7 grid grid-cols-1 items-start gap-6 md:grid-cols-[1.6fr_1fr]">
            {/* LEFT LIQUID-GLASS CART TABLE */}
            <section className="glass-card p-5 sm:p-6 lg:p-7">
              <div className="hidden border-b border-white/60 pb-3.5 text-[14px] font-semibold text-[#5C164E] sm:grid sm:grid-cols-12">
                <span className="sm:col-span-7">Sản phẩm</span>
                <span className="text-center sm:col-span-3">Số lượng</span>
                <span className="text-right sm:col-span-2">Thành tiền</span>
              </div>

              <div className="divide-y divide-white/55">
                {cart.map((item) => {
                  const unitTotal = item.basePrice + item.extraPrice;
                  return (
                    <div
                      key={item.key}
                      className="grid items-center gap-4 py-5 first:pt-4 last:pb-1 sm:grid-cols-12"
                    >
                      <div className="flex items-center gap-3.5 sm:col-span-7">
                        <Link
                          href={
                            item.productId === "custom-bouquet"
                              ? "/tu-mix-hoa"
                              : `/san-pham/${item.slug}?mau=${encodeURIComponent(item.variantId || "")}`
                          }
                          className="h-[88px] w-[88px] shrink-0 overflow-hidden rounded-[12px] border border-white/80 bg-white/55 shadow-xs lg:h-[100px] lg:w-[100px]"
                        >
                          {item.image ? (
                            <VariantPhoto focus={item.imageFocus}
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center px-2 text-center text-[11px] font-medium text-[#5C164E]/70">
                              Chưa ảnh gốc
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0 flex-1">
                          <Link
                            href={
                              item.productId === "custom-bouquet"
                                ? "/tu-mix-hoa"
                                : `/san-pham/${item.slug}?mau=${encodeURIComponent(item.variantId || "")}`
                            }
                            className="font-display line-clamp-2 text-[18px] font-bold leading-snug text-[#5C164E] hover:underline lg:text-[20px]"
                          >
                            {item.name}
                          </Link>
                          <p className="mt-1 text-xs text-[#5C164E]">
                            {[item.colorName, item.packagingLabel].filter(Boolean).join(" · ")}
                            {item.imageIsReference && <strong className="block">Ảnh minh họa chung</strong>}
                          </p>

                          <p className="mt-1 text-[15.5px] font-bold text-[#5C164E]">
                            {formatVND(unitTotal)}
                          </p>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            className="mt-1 inline-block text-[13px] font-medium text-[#5C164E] underline decoration-[#5C164E]/75 underline-offset-3 hover:text-[#991B1B]"
                          >
                            Xóa
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:col-span-3 sm:justify-center">
                        <span className="text-xs font-semibold text-[#5C164E]/75 sm:hidden">
                          Số lượng:
                        </span>
                        <div className="inline-flex items-center gap-1.5 rounded-full border border-white/75 bg-white/30 px-2 py-1">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label={`Giảm số lượng ${item.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/55"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-5 text-center text-[14px] font-bold text-[#5C164E]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            disabled={item.quantity >= MAX_ORDER_LINE_QUANTITY}
                            aria-label={`Tăng số lượng ${item.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/55"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center justify-between sm:col-span-2 sm:justify-end">
                        <span className="text-xs font-semibold text-[#5C164E]/75 sm:hidden">
                          Thành tiền:
                        </span>
                        <span className="text-[16px] font-bold text-[#5C164E]">
                          {formatVND(unitTotal * item.quantity)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* RIGHT LIQUID-GLASS ORDER SUMMARY CARD */}
            <aside className="glass-card p-6 sm:p-7">
              <h2 className="font-display border-b border-white/60 pb-4 text-[25px] font-bold leading-tight text-[#5C164E]">
                Tóm tắt đơn hàng
              </h2>

              <div className="border-b border-white/60 py-5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[16px] font-medium text-[#5C164E]">
                    Tạm tính
                  </span>
                  <span className="text-[22px] font-bold tracking-tight text-[#5C164E]">
                    {formatVND(displayedSubtotal)}
                  </span>
                </div>

                {discount > 0 && (
                  <p className="mt-1.5 text-right text-xs font-semibold text-[#3D5A35]">
                    Đã giảm {formatVND(discount)} ({appliedCode})
                  </p>
                )}
              </div>

              <div className="mt-3.5">
                {!showCouponBox ? (
                  <button
                    type="button"
                    onClick={() => setShowCouponBox(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5C164E]/80 underline decoration-[#5C164E]/45 underline-offset-3 hover:text-[#5C164E]"
                  >
                    <Tag className="h-3 w-3" />
                    <span>Nhập mã ưu đãi (nếu có)</span>
                  </button>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="DECOREX10"
                      className="liquid-glass-input !py-2 !text-xs uppercase"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-xl border border-white/75 bg-white/45 px-3.5 py-2 text-xs font-semibold text-[#5C164E] hover:bg-white/75"
                    >
                      Áp dụng
                    </button>
                  </form>
                )}
              </div>

              <Link
                href={`/thanh-toan${appliedCode ? `?ma=${appliedCode}` : ""}`}
                className="btn-plum-solid mt-5 flex w-full items-center justify-center gap-2.5 py-3.5 text-[15.5px] font-semibold"
              >
                <span>Tiến hành đặt hàng</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </aside>
          </div>
        )}
      </div>
    </div>
  );
}
