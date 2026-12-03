"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag } from "lucide-react";
import { COUPONS, formatVND } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";

function SymmetricalYarnFlourish({ flip = false }: { flip?: boolean }) {
  return (
    <svg
      viewBox="0 0 210 42"
      fill="none"
      aria-hidden="true"
      className={`hidden h-9 w-[150px] sm:block md:w-[195px] ${
        flip ? "-scale-x-100" : ""
      }`}
    >
      <path
        d="M6 31C38 14 78 16 124 27C154 34 192 31 188 18C184 7 166 10 165 20C164 31 186 35 205 29"
        stroke="#E3AA38"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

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
      showToast("Mã ưu đãi chưa đúng — thử DECOREX10 hoặc FREESHIP nhé!");
    }
  };

  return (
    <div
      style={{ backgroundImage: "url('/images/scenic/bg-gio-hang.jpg')" }}
      className="relative min-h-dvh bg-cover bg-center bg-no-repeat pt-[92px] pb-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white/10"
      />

      <div className="relative mx-auto max-w-[1180px] px-4 sm:px-6 lg:px-8">
        {/* Centered Italic Serif "Giỏ hàng" Flanked by Symmetrical Golden Curling Yarn Threads */}
        <div className="flex items-center justify-center gap-3 sm:gap-5">
          <SymmetricalYarnFlourish />
          <h1 className="font-display text-[48px] font-bold italic leading-none tracking-[-0.02em] text-[#4B0E36] sm:text-[58px]">
            Giỏ hàng
          </h1>
          <SymmetricalYarnFlourish flip />
        </div>

        {cart.length === 0 ? (
          <div className="liquid-glass-card mx-auto mt-8 max-w-[540px] px-6 py-12 text-center sm:px-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full border border-white/80 bg-white/45 text-[#4B0E36]">
              <ShoppingBag className="h-7 w-7" />
            </div>
            <h2 className="font-display mt-4 text-3xl font-bold italic text-[#4B0E36]">
              Giỏ hàng đang trống
            </h2>
            <p className="mt-2 text-sm text-[#4B0E36]/80">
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
                href="/dat-theo-yeu-cau"
                className="rounded-xl border border-[#4B0E36]/45 bg-white/45 px-5 py-3 text-sm font-semibold text-[#4B0E36] hover:bg-white/75"
              >
                Tự mix bó hoa
              </Link>
            </div>
          </div>
        ) : (
          <div className="mt-7 grid items-start gap-7 lg:grid-cols-12">
            {/* ============================================================
                LEFT LIQUID-GLASS CART TABLE (Matches Reference Screen 3 100%)
                ============================================================ */}
            <section className="liquid-glass-card p-5 sm:p-7 lg:col-span-8">
              {/* Column Headers */}
              <div className="hidden border-b border-white/65 pb-3.5 text-[14px] font-semibold text-[#4B0E36] sm:grid sm:grid-cols-12">
                <span className="sm:col-span-7">Sản phẩm</span>
                <span className="text-center sm:col-span-3">Số lượng</span>
                <span className="text-right sm:col-span-2">Thành tiền</span>
              </div>

              {/* Item Rows */}
              <div className="divide-y divide-white/60">
                {cart.map((item) => {
                  const unitTotal = item.basePrice + item.extraPrice;
                  const variantNote =
                    item.colorName && item.colorName !== "Mẫu tiêu chuẩn"
                      ? ` · ${item.colorName}`
                      : "";

                  return (
                    <div
                      key={item.key}
                      className="grid items-center gap-4 py-5 first:pt-4 last:pb-1 sm:grid-cols-12"
                    >
                      {/* Product Photo + Title + Unit Price + Underlined "Xóa" */}
                      <div className="flex items-center gap-4 sm:col-span-7">
                        <Link
                          href={
                            item.productId === "custom-bouquet"
                              ? "/dat-theo-yeu-cau"
                              : `/san-pham/${item.slug}`
                          }
                          className="h-[94px] w-[128px] shrink-0 overflow-hidden rounded-[12px] border border-white/85 bg-white/65 shadow-xs sm:h-[104px] sm:w-[148px]"
                        >
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center px-2 text-center text-[11px] font-medium text-[#4B0E36]/70">
                              Chưa ảnh gốc
                            </div>
                          )}
                        </Link>

                        <div className="min-w-0 flex-1">
                          <Link
                            href={
                              item.productId === "custom-bouquet"
                                ? "/dat-theo-yeu-cau"
                                : `/san-pham/${item.slug}`
                            }
                            className="font-display line-clamp-2 text-[20px] font-bold leading-snug text-[#4B0E36] hover:underline sm:text-[21px]"
                          >
                            {item.name}
                            {variantNote}
                          </Link>

                          <p className="mt-1 text-[16px] font-bold text-[#4B0E36]">
                            {formatVND(unitTotal)}
                          </p>

                          <button
                            type="button"
                            onClick={() => removeFromCart(item.key)}
                            className="mt-1.5 inline-block text-[13.5px] font-medium text-[#4B0E36] underline decoration-[#4B0E36]/75 underline-offset-3 hover:text-[#991B1B]"
                          >
                            Xóa
                          </button>
                        </div>
                      </div>

                      {/* Quantity Pill Stepper */}
                      <div className="flex items-center justify-between sm:col-span-3 sm:justify-center">
                        <span className="text-xs font-semibold text-[#4B0E36]/75 sm:hidden">
                          Số lượng:
                        </span>
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/32 px-2.5 py-1 shadow-[inset_0_1px_1px_rgba(255,255,255,0.85)]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label={`Giảm số lượng ${item.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/55"
                          >
                            <Minus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-5 text-center text-[14.5px] font-bold text-[#4B0E36]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label={`Tăng số lượng ${item.name}`}
                            className="inline-flex h-7 w-7 items-center justify-center rounded-full text-[#4B0E36] hover:bg-white/55"
                          >
                            <Plus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Line Total */}
                      <div className="flex items-center justify-between sm:col-span-2 sm:justify-end">
                        <span className="text-xs font-semibold text-[#4B0E36]/75 sm:hidden">
                          Thành tiền:
                        </span>
                        <span className="text-[16.5px] font-bold text-[#4B0E36]">
                          {formatVND(unitTotal * item.quantity)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* ============================================================
                RIGHT LIQUID-GLASS ORDER SUMMARY CARD
                ============================================================ */}
            <aside className="liquid-glass-card p-6 sm:p-7 lg:col-span-4">
              <h2 className="font-display border-b border-white/65 pb-4 text-[26px] font-bold leading-tight text-[#4B0E36]">
                Tóm tắt đơn hàng
              </h2>

              <div className="border-b border-white/65 py-5">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[16px] font-medium text-[#4B0E36]">
                    Tạm tính
                  </span>
                  <span className="text-[22px] font-bold tracking-tight text-[#4B0E36]">
                    {formatVND(displayedSubtotal)}
                  </span>
                </div>

                {discount > 0 && (
                  <p className="mt-1.5 text-right text-xs font-semibold text-[#3D5A35]">
                    Đã giảm {formatVND(discount)} ({appliedCode})
                  </p>
                )}
              </div>

              {/* Optional discreet coupon disclosure */}
              <div className="mt-3.5">
                {!showCouponBox ? (
                  <button
                    type="button"
                    onClick={() => setShowCouponBox(true)}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4B0E36]/80 underline decoration-[#4B0E36]/45 underline-offset-3 hover:text-[#4B0E36]"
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
                      placeholder="DECOREX10 / FREESHIP"
                      className="liquid-glass-input !py-2 !text-xs uppercase"
                    />
                    <button
                      type="submit"
                      className="shrink-0 rounded-xl border border-[#4B0E36]/45 bg-white/55 px-3.5 py-2 text-xs font-semibold text-[#4B0E36] hover:bg-white/80"
                    >
                      Áp dụng
                    </button>
                  </form>
                )}
              </div>

              <Link
                href={`/thanh-toan${appliedCode ? `?ma=${appliedCode}` : ""}`}
                className="btn-plum-solid mt-5 flex w-full items-center justify-center gap-2.5 py-3.5 text-[16px] font-semibold"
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
