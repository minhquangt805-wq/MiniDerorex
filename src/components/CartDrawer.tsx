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
      className="decorex-cart-drawer liquid-glass-card"
    >
      <div className="flex h-full flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#EAE0D6] px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#7A3B63]" />
            <h2 className="font-display text-2xl font-bold text-[#4A193C]">
              Giỏ hàng ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            autoFocus
            onClick={closeCart}
            aria-label="Đóng giỏ hàng"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full text-[#6A495F] transition-colors hover:bg-[#F2EBF5] hover:text-[#4A193C]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Freeship Progress */}
        <div className="border-b border-white/65 bg-white/15 px-5 py-3.5">
          <div className="flex items-center gap-2 text-xs text-[#6A495F]">
            <Truck className="h-4 w-4 shrink-0 text-[#7A3B63]" />
            {remainingForFreeShip > 0 ? (
              <span>
                Mua thêm{" "}
                <strong className="text-[#4A193C]">
                  {formatVND(remainingForFreeShip)}
                </strong>{" "}
                để được{" "}
                <strong className="text-[#7D8C75]">Miễn phí vận chuyển</strong>
              </span>
            ) : (
              <span className="font-semibold text-[#7D8C75]">
                Tuyệt vời! Đơn hàng của bạn đã đủ điều kiện Freeship toàn quốc.
              </span>
            )}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#EAE0D6]">
            <div
              className="h-full rounded-full bg-[#7A3B63] transition-all duration-300"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center py-12 text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#F4ECE4] text-[#7A3B63]">
                <ShoppingBag className="h-7 w-7" />
              </div>
              <p className="font-display mt-4 text-2xl font-semibold text-[#4A193C]">
                Giỏ hàng đang trống
              </p>
              <p className="mt-1.5 max-w-xs text-sm text-[#8F7484]">
                Khám phá những bó hoa len mộc mạc và móc khóa len nhỏ xinh đang
                chờ bạn nhé!
              </p>
              <Link
                href="/san-pham"
                onClick={closeCart}
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#4A193C] px-6 py-3 text-xs font-semibold text-[#FBF6F0] hover:bg-[#36102B]"
              >
                <span>Khám phá cửa hàng</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          ) : (
            <ul className="space-y-4">
              {cart.map((item) => {
                const unitTotal = item.basePrice + item.extraPrice;
                return (
                  <li
                    key={item.key}
                    className="flex gap-3.5 rounded-2xl border border-[#EAE0D6] bg-[#FFFDFB] p-3"
                  >
                    <Link
                      href={
                        item.productId === "custom-bouquet"
                          ? "/dat-theo-yeu-cau"
                          : `/san-pham/${item.slug}`
                      }
                      onClick={closeCart}
                      className="h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-[#F4ECE4]"
                    >
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center px-1 text-center text-[10px] font-medium text-[#8F7484]">
                          Chưa ảnh gốc
                        </div>
                      )}
                    </Link>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={
                            item.productId === "custom-bouquet"
                              ? "/dat-theo-yeu-cau"
                              : `/san-pham/${item.slug}`
                          }
                          onClick={closeCart}
                          className="line-clamp-2 text-sm font-semibold leading-snug text-[#4A193C] hover:text-[#7A3B63]"
                        >
                          {item.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.key)}
                          aria-label={`Xóa ${item.name}`}
                          className="text-[#8F7484] hover:text-[#b43c2e]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <div className="mt-1 flex flex-wrap items-center gap-1.5 text-[11px] text-[#8F7484]">
                        <span
                          className="inline-block h-2.5 w-2.5 rounded-full border border-[#C9B3BF]"
                          style={{ backgroundColor: item.colorHex }}
                        />
                        <span>{item.colorName}</span>
                        <span>•</span>
                        <span className="truncate">{item.packagingLabel}</span>
                      </div>

                      {item.cardMessage && (
                        <p className="mt-1.5 flex items-start gap-1 rounded-lg bg-[#F4ECE4] px-2 py-1 text-[11px] text-[#6A495F]">
                          <Gift className="mt-0.5 h-3 w-3 shrink-0 text-[#7A3B63]" />
                          <span className="line-clamp-2">
                            Thiệp: &ldquo;{item.cardMessage}&rdquo;
                          </span>
                        </p>
                      )}

                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-full border border-[#EAE0D6] bg-[#FBF6F0]">
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity - 1)
                            }
                            aria-label="Giảm số lượng"
                            className="flex h-7 w-7 items-center justify-center text-[#6A495F] hover:text-[#4A193C]"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-6 text-center text-xs font-semibold text-[#4A193C]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              updateQuantity(item.key, item.quantity + 1)
                            }
                            aria-label="Tăng số lượng"
                            className="flex h-7 w-7 items-center justify-center text-[#6A495F] hover:text-[#4A193C]"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        <span className="text-sm font-semibold text-[#4A193C]">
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
          <div className="border-t border-[#EAE0D6] bg-[#FFFDFB] px-5 py-4">
            <div className="flex items-center justify-between text-sm">
              <span className="text-[#6A495F]">Tạm tính</span>
              <span className="text-lg font-bold text-[#4A193C]">
                {formatVND(cartSubtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#8F7484]">
              Mọi đơn hàng đều được tặng kèm thiệp viết tay miễn phí.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <Link
                href="/gio-hang"
                onClick={closeCart}
                className="flex items-center justify-center rounded-full border border-[#C9B3BF] bg-[#FBF6F0] px-4 py-3 text-xs font-semibold text-[#4A193C] transition-colors hover:border-[#4A193C]"
              >
                Xem giỏ hàng
              </Link>
              <Link
                href="/thanh-toan"
                onClick={closeCart}
                className="flex items-center justify-center gap-1.5 rounded-full bg-[#4A193C] px-4 py-3 text-xs font-semibold text-[#FBF6F0] transition-colors hover:bg-[#36102B]"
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
