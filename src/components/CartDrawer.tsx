"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Gift,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from "lucide-react";
import { SITE_CONFIG, formatVND } from "@/data/catalog";
import { useStore } from "@/context/StoreContext";
import { ModalDialog } from "./ModalDialog";

export function CartDrawer() {
  const {
    cart,
    cartCount,
    cartSubtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeFromCart,
  } = useStore();

  const remainingForFreeShip = Math.max(
    0,
    SITE_CONFIG.freeShippingThreshold - cartSubtotal
  );
  const progressPct = Math.min(
    100,
    Math.round((cartSubtotal / SITE_CONFIG.freeShippingThreshold) * 100)
  );

  return (
    <ModalDialog
      open={isCartOpen}
      onClose={closeCart}
      ariaLabel="Giỏ hàng của bạn"
      variant="drawer-right"
    >
      <div className="flex h-full flex-col text-[#5C164E]">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/55 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#5C164E]" />
            <h2 className="font-display text-2xl font-bold italic text-[#5C164E]">
              Giỏ hàng ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            autoFocus
            onClick={closeCart}
            aria-label="Đóng giỏ hàng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#5C164E] hover:bg-white/45"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Freeship Progress */}
        <div className="border-b border-white/55 bg-white/20 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-[#5C164E]/90">
            <Truck className="h-4 w-4 shrink-0 text-[#5C164E]" />
            {remainingForFreeShip > 0 ? (
              <span>
                Mua thêm{" "}
                <strong className="text-[#5C164E]">
                  {formatVND(remainingForFreeShip)}
                </strong>{" "}
                để được{" "}
                <strong className="text-[#3D5A35]">Miễn phí vận chuyển</strong>
              </span>
            ) : (
              <span className="font-semibold text-[#3D5A35]">
                Tuyệt vời! Đơn hàng của bạn đã đủ điều kiện Freeship toàn quốc.
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/55">
            <div
              className="h-full rounded-full bg-[#5C164E] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full border border-white/65 bg-white/35 text-[#5C164E]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display mt-4 text-2xl font-bold italic text-[#5C164E]">
                Giỏ hàng đang trống
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#5C164E]/80">
                Khám phá những bó hoa len mộc mạc và móc khóa len nhỏ xinh đang
                chờ bạn nhé!
              </p>
              <Link
                href="/san-pham"
                onClick={closeCart}
                className="btn-plum-solid mt-6 inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold"
              >
                <span>Khám phá cửa hàng</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-3.5">
              {cart.map((item) => {
                const unitTotal = item.basePrice + item.extraPrice;
                return (
                  <li
                    key={item.key}
                    className="liquid-glass-subcard flex gap-3.5 p-3"
                  >
                    <Link
                      href={
                        item.productId === "custom-bouquet"
                          ? "/tu-mix-hoa"
                          : `/san-pham/${item.slug}`
                      }
                      onClick={closeCart}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/70 bg-white/45"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-1 text-center text-[10px] font-medium text-[#5C164E]/70">
                          Chưa ảnh gốc
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={
                            item.productId === "custom-bouquet"
                              ? "/tu-mix-hoa"
                              : `/san-pham/${item.slug}`
                          }
                          onClick={closeCart}
                          className="font-display line-clamp-2 text-[15px] font-bold leading-snug text-[#5C164E] hover:underline"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Xóa ${item.name}`}
                          className="text-[#5C164E]/70 hover:text-[#991B1B]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#5C164E]/75">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full border border-white"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        <span>{item.colorName}</span>
                        <span>•</span>
                        <span className="truncate">{item.packagingLabel}</span>
                      </div>

                      {item.cardMessage && (
                        <p className="mt-1.5 flex items-start gap-1 rounded-lg bg-white/35 px-2 py-1 text-[11px] text-[#5C164E]">
                          <Gift className="mt-0.5 h-3 w-3 shrink-0" />
                          <span className="line-clamp-2">
                            Thiệp: &ldquo;{item.cardMessage}&rdquo;
                          </span>
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-white/75 bg-white/35">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="Giảm số lượng"
                            className="flex h-7 w-7 items-center justify-center text-[#5C164E]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-6 text-center text-xs font-bold text-[#5C164E]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="Tăng số lượng"
                            className="flex h-7 w-7 items-center justify-center text-[#5C164E]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-bold text-[#5C164E]">
                          {formatVND(unitTotal * item.quantity)}
                        </span>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="border-t border-white/55 bg-white/25 px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-[#5C164E]/85">Tạm tính</span>
              <span className="text-lg font-bold text-[#5C164E]">
                {formatVND(cartSubtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5C164E]/75">
              Mọi đơn hàng đều được tặng kèm thiệp viết tay miễn phí.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/gio-hang"
                onClick={closeCart}
                className="flex items-center justify-center rounded-xl border border-white/75 bg-white/40 px-4 py-3 text-xs font-semibold text-[#5C164E] hover:bg-white/65"
              >
                Xem giỏ hàng
              </Link>
              <Link
                href="/thanh-toan"
                onClick={closeCart}
                className="btn-plum-solid flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-semibold"
              >
                <span>Thanh toán</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        )}
      </div>
    </ModalDialog>
  );
}
