"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  QrCode,
  ShoppingCart,
  Truck,
  UserCheck,
  Wallet,
} from "lucide-react";
import { COUPONS, SITE_CONFIG, formatVND } from "@/data/catalog";
import { SavedOrder, useStore } from "@/context/StoreContext";
import { useAuth } from "@/context/AuthContext";

function CheckoutYarnSwirl() {
  return (
    <svg
      viewBox="0 0 265 44"
      fill="none"
      aria-hidden="true"
      className="hidden h-10 w-[235px] sm:block"
    >
      <path
        d="M4 33C46 28 84 22 108 16C128 11 118 4 106 11C95 18 112 31 154 24C194 17 228 18 258 31"
        stroke="#E3AA38"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { cart, cartSubtotal, clearCart, saveOrder, showToast } = useStore();
  const { user, login } = useAuth();

  const initialCoupon = (searchParams.get("ma") || "").toUpperCase();
  const appliedCoupon = COUPONS[initialCoupon] || null;

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [fullAddress, setFullAddress] = useState("");
  const [orderNotes, setOrderNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "vietqr">("cod");
  const [showOtherPayment, setShowOtherPayment] = useState(false);

  const [completedOrder, setCompletedOrder] = useState<SavedOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [quickSigningIn, setQuickSigningIn] = useState(false);

  // Auto-fill recipient details when signed in
  useEffect(() => {
    if (!user) return;
    setCustomerName((prev) => prev || user.name || "");
    setPhone((prev) => prev || (user.phone || "").replace(/\s+/g, ""));
    setFullAddress((prev) => prev || user.address || "");
  }, [user]);

  const handleQuickCustomerLogin = async () => {
    setQuickSigningIn(true);
    const res = await login("khachhang@decorex.vn", "Customer@2026");
    setQuickSigningIn(false);
    if (res.user) {
      showToast(`Đã điền sẵn thông tin của ${res.user.name}`);
    }
  };

  const discount =
    appliedCoupon?.type === "percent"
      ? Math.round((cartSubtotal * appliedCoupon.value) / 100)
      : 0;
  const shippingFee =
    cartSubtotal >= SITE_CONFIG.freeShippingThreshold ||
    appliedCoupon?.type === "freeship"
      ? 0
      : SITE_CONFIG.standardShippingFee;
  const total = Math.max(0, cartSubtotal - discount + shippingFee);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSubmitError(null);

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const paymentLabel =
      paymentMethod === "cod"
        ? "Thanh toán khi nhận hàng (COD)"
        : "Chuyển khoản ngân hàng (VietQR)";

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: user?.email || "",
          address: fullAddress.trim(),
          shippingMethod: "Giao tiêu chuẩn toàn quốc (2–4 ngày)",
          paymentMethod: paymentLabel,
          isGiftHidePrice: false,
          deliveryDate: orderNotes.trim()
            ? `Ghi chú: ${orderNotes.trim()}`
            : "Sớm nhất có thể",
          discount,
          shippingFee,
          items: cart,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setSubmitError(data.error || "Không thể gửi đơn hàng lúc này.");
        return;
      }

      const newOrder: SavedOrder = {
        orderCode: data.order.orderCode,
        createdAt: new Date(data.order.createdAt).toLocaleString("vi-VN"),
        customerName: data.order.customerName,
        phone: data.order.phone,
        address: data.order.address,
        shippingMethod: data.order.shippingMethod,
        paymentMethod: data.order.paymentMethod,
        isGiftHidePrice: data.order.isGiftHidePrice,
        deliveryDate: data.order.deliveryDate,
        subtotal: data.order.subtotal,
        discount: data.order.discount,
        shippingFee: data.order.shippingFee,
        total: data.order.total,
        items: cart,
      };

      saveOrder(newOrder);
      clearCart();
      setCompletedOrder(newOrder);
    } catch {
      setSubmitError("Mất kết nối tới máy chủ. Vui lòng thử lại.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      style={{ backgroundImage: "url('/images/scenic/bg-dat-hang.jpg')" }}
      className="relative min-h-dvh bg-cover bg-center bg-no-repeat pt-[88px] pb-16"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-white/10"
      />

      <div className="relative mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
        {completedOrder ? (
          <div className="liquid-glass-card mx-auto mt-6 max-w-[680px] p-7 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#6F8267]/20 text-[#4B0E36]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#4B0E36]/75">
              Đặt hàng thành công
            </p>
            <h1 className="font-display mt-1 text-4xl font-bold italic text-[#4B0E36]">
              Cảm ơn {completedOrder.customerName} thật nhiều!
            </h1>
            <p className="mt-2 text-sm text-[#4B0E36]/85">
              Mã đơn hàng của bạn là{" "}
              <strong className="text-[#4B0E36]">
                #{completedOrder.orderCode}
              </strong>
              . DecoreX sẽ nhắn Zalo xác nhận đơn và chụp ảnh thành phẩm trước
              khi gửi nhé.
            </p>

            <div className="liquid-glass-subcard mt-6 p-5 text-left text-xs text-[#4B0E36]">
              <div className="grid gap-2 sm:grid-cols-2">
                <p>
                  <strong>Người nhận:</strong> {completedOrder.customerName}
                </p>
                <p>
                  <strong>Số điện thoại:</strong> {completedOrder.phone}
                </p>
                <p className="sm:col-span-2">
                  <strong>Địa chỉ giao:</strong> {completedOrder.address}
                </p>
                <p className="sm:col-span-2">
                  <strong>Thanh toán:</strong> {completedOrder.paymentMethod}
                </p>
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/65 pt-3 text-base font-bold">
                <span>Tổng cộng</span>
                <span>{formatVND(completedOrder.total)}</span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {user && (
                <Link
                  href="/tai-khoan"
                  className="btn-plum-solid px-7 py-3 text-xs font-semibold"
                >
                  Theo dõi trạng thái đơn hàng
                </Link>
              )}
              <Link
                href="/san-pham"
                className="rounded-xl border border-[#4B0E36]/45 bg-white/55 px-6 py-3 text-xs font-semibold text-[#4B0E36] hover:bg-white/80"
              >
                Tiếp tục khám phá đồ len
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="liquid-glass-card mx-auto mt-10 max-w-[540px] px-6 py-12 text-center">
            <h1 className="font-display text-4xl font-bold italic text-[#4B0E36]">
              Chưa có sản phẩm để đặt hàng
            </h1>
            <p className="mt-2 text-sm text-[#4B0E36]/80">
              Hãy chọn mẫu hoa len hoặc móc khóa bạn yêu thích trước khi thanh
              toán nhé.
            </p>
            <Link
              href="/san-pham"
              className="btn-plum-solid mt-6 inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold"
            >
              <span>Quay lại cửa hàng</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Top-Left Italic Serif "Đặt hàng" + Golden Curling Yarn Thread */}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex items-center gap-4">
                <h1 className="font-display text-[46px] font-bold italic leading-none tracking-[-0.02em] text-[#4B0E36] sm:text-[56px]">
                  Đặt hàng
                </h1>
                <CheckoutYarnSwirl />
              </div>

              {/* Subtle 1-line account helper pill */}
              {user ? (
                <Link
                  href="/tai-khoan"
                  className="liquid-glass-nav-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#4B0E36]"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>{user.name}</span>
                </Link>
              ) : (
                <button
                  type="button"
                  disabled={quickSigningIn}
                  onClick={handleQuickCustomerLogin}
                  className="liquid-glass-nav-pill px-3.5 py-1.5 text-xs font-semibold text-[#4B0E36] hover:bg-white/65"
                >
                  {quickSigningIn
                    ? "Đang điền..."
                    : "Đã có tài khoản? Điền nhanh thông tin →"}
                </button>
              )}
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2]/90 px-4 py-3 text-xs font-medium text-[#991B1B]"
              >
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{submitError}</span>
              </div>
            )}

            {/* ============================================================
                2 EQUAL SIDE-BY-SIDE LIQUID-GLASS CARDS (Matches Reference Screen 4 100%)
                ============================================================ */}
            <form
              onSubmit={handleSubmit}
              className="mt-5 grid items-start gap-7 lg:grid-cols-2"
            >
              {/* LEFT CARD: Thông tin giao hàng + Thanh toán */}
              <section className="liquid-glass-card p-6 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <Truck strokeWidth={1.8} className="h-6 w-6 text-[#4B0E36]" />
                  <h2 className="font-display text-[25px] font-bold text-[#4B0E36]">
                    Thông tin giao hàng
                  </h2>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label
                      htmlFor="checkout-fullname"
                      className="mb-1.5 block text-[13.5px] font-semibold text-[#4B0E36]"
                    >
                      Họ và tên *
                    </label>
                    <input
                      id="checkout-fullname"
                      name="fullname"
                      type="text"
                      autoComplete="name"
                      enterKeyHint="next"
                      required
                      minLength={2}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nhập họ và tên"
                      className="liquid-glass-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="mb-1.5 block text-[13.5px] font-semibold text-[#4B0E36]"
                    >
                      Số điện thoại *
                    </label>
                    <input
                      id="checkout-phone"
                      name="phone"
                      type="tel"
                      inputMode="tel"
                      autoComplete="tel"
                      enterKeyHint="next"
                      required
                      pattern="^0[35789][0-9]{8}$"
                      title="Số điện thoại Việt Nam gồm 10 chữ số (ví dụ: 0938682419)"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="Nhập số điện thoại"
                      className="liquid-glass-input"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-address"
                      className="mb-1.5 block text-[13.5px] font-semibold text-[#4B0E36]"
                    >
                      Địa chỉ giao hàng *
                    </label>
                    <textarea
                      id="checkout-address"
                      name="address"
                      rows={2}
                      autoComplete="street-address"
                      required
                      value={fullAddress}
                      onChange={(e) => setFullAddress(e.target.value)}
                      placeholder="Nhập địa chỉ nhận hàng (số nhà, đường, phường/xã, quận/huyện, tỉnh/thành phố)"
                      className="liquid-glass-input resize-y"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="mb-1.5 block text-[13.5px] font-semibold text-[#4B0E36]"
                    >
                      Ghi chú
                    </label>
                    <textarea
                      id="checkout-notes"
                      name="notes"
                      rows={2}
                      value={orderNotes}
                      onChange={(e) => setOrderNotes(e.target.value)}
                      placeholder="Nhập ghi chú (nếu có)"
                      className="liquid-glass-input resize-y"
                    />
                  </div>
                </div>

                {/* Payment Method Section */}
                <div className="mt-6">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <Wallet
                        strokeWidth={1.8}
                        className="h-5 w-5 text-[#4B0E36]"
                      />
                      <h2 className="font-display text-[25px] font-bold text-[#4B0E36]">
                        Thanh toán
                      </h2>
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowOtherPayment((v) => !v)}
                      className="text-xs font-medium text-[#4B0E36]/75 underline decoration-[#4B0E36]/40 underline-offset-3 hover:text-[#4B0E36]"
                    >
                      {showOtherPayment ? "Thu gọn" : "Đổi sang VietQR"}
                    </button>
                  </div>

                  <div className="mt-3 space-y-2">
                    <label className="liquid-glass-subcard flex cursor-pointer items-center gap-3 px-4 py-3 text-[14px] font-medium text-[#4B0E36]">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "cod"}
                        onChange={() => setPaymentMethod("cod")}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.8px] border-[#560D3D] ${
                          paymentMethod === "cod" ? "bg-white/70" : ""
                        }`}
                      >
                        {paymentMethod === "cod" && (
                          <span className="h-2.5 w-2.5 rounded-full bg-[#560D3D]" />
                        )}
                      </span>
                      <span>Thanh toán khi nhận hàng (COD)</span>
                    </label>

                    {(showOtherPayment || paymentMethod === "vietqr") && (
                      <label className="liquid-glass-subcard flex cursor-pointer items-center justify-between gap-3 px-4 py-3 text-[14px] font-medium text-[#4B0E36]">
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="payment"
                            checked={paymentMethod === "vietqr"}
                            onChange={() => setPaymentMethod("vietqr")}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-[1.8px] border-[#560D3D] bg-white/70"
                          >
                            {paymentMethod === "vietqr" && (
                              <span className="h-2.5 w-2.5 rounded-full bg-[#560D3D]" />
                            )}
                          </span>
                          <span>Chuyển khoản ngân hàng (VietQR 24/7)</span>
                        </span>
                        <QrCode className="h-4 w-4 text-[#4B0E36]" />
                      </label>
                    )}
                  </div>
                </div>
              </section>

              {/* RIGHT CARD: Đơn hàng của bạn */}
              <section className="liquid-glass-card p-6 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <ShoppingCart
                    strokeWidth={1.8}
                    className="h-6 w-6 text-[#4B0E36]"
                  />
                  <h2 className="font-display text-[25px] font-bold text-[#4B0E36]">
                    Đơn hàng của bạn
                  </h2>
                </div>

                <ul className="mt-4 max-h-[340px] divide-y divide-white/60 overflow-y-auto pr-1">
                  {cart.map((item) => {
                    const unitTotal = item.basePrice + item.extraPrice;
                    return (
                      <li
                        key={item.key}
                        className="flex items-center justify-between gap-3.5 py-3.5 first:pt-1"
                      >
                        <div className="flex min-w-0 items-center gap-3.5">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.name}
                              className="h-[76px] w-[104px] shrink-0 rounded-[12px] border border-white/85 bg-white/65 object-cover shadow-xs"
                            />
                          ) : (
                            <div className="flex h-[76px] w-[104px] shrink-0 items-center justify-center rounded-[12px] border border-white/85 bg-white/65 px-2 text-center text-[10px] font-medium text-[#4B0E36]/70">
                              Chưa ảnh
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="font-display line-clamp-2 text-[19px] font-bold leading-snug text-[#4B0E36]">
                              {item.name}
                            </p>
                            <p className="mt-1 text-[16px] font-bold text-[#4B0E36]">
                              {formatVND(unitTotal)}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-[15px] font-semibold text-[#4B0E36]">
                          × {item.quantity}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 space-y-2.5 border-t border-white/65 pt-4 text-[15.5px] text-[#4B0E36]">
                  <div className="flex items-center justify-between">
                    <span>Tạm tính</span>
                    <span className="font-bold">{formatVND(cartSubtotal)}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex items-center justify-between text-[#3D5A35]">
                      <span>Ưu đãi ({initialCoupon})</span>
                      <span className="font-bold">-{formatVND(discount)}</span>
                    </div>
                  )}

                  <div className="flex items-center justify-between">
                    <span>Phí giao hàng</span>
                    <span className="font-bold">
                      {shippingFee === 0 ? "0đ" : formatVND(shippingFee)}
                    </span>
                  </div>

                  <div className="flex items-baseline justify-between border-t border-white/65 pt-3.5">
                    <span className="font-display text-[24px] font-bold text-[#4B0E36]">
                      Tổng cộng
                    </span>
                    <span className="text-[26px] font-bold tracking-tight text-[#4B0E36]">
                      {formatVND(total)}
                    </span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-plum-solid mt-6 flex w-full items-center justify-center gap-2.5 py-3.5 text-[16.5px] font-semibold disabled:opacity-60"
                >
                  <span>
                    {submitting ? "Đang gửi đơn hàng..." : "Xác nhận đặt hàng"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </section>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center text-sm text-[#4B0E36]">
          Đang tải trang đặt hàng DecoreX...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
