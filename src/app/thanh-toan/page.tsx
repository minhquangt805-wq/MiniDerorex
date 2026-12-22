"use client";

import { VariantPhoto } from "@/components/VariantPhoto";

import React, { Suspense, useEffect, useRef, useState } from "react";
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
import { PAYMENT_BANK } from "@/lib/paymentConfig";

const SAVED_ADDRESS_KEY = "decorex_confirmed_shipping_address_v2";
const LEGACY_SAVED_ADDRESS_KEY = "decorex_confirmed_shipping_address_v1";

interface AddressArea {
  code: string;
  name: string;
  label: string;
}

interface AddressProvince extends AddressArea {
  wards: AddressArea[];
}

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
        stroke="#DFAA3B"
        strokeWidth="1.65"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CheckoutContent() {
  const searchParams = useSearchParams();
  const { cart, cartSubtotal, clearCart, saveOrder, showToast } = useStore();
  const { user, loading: authLoading, updateAddress } = useAuth();

  const initialCoupon = (searchParams.get("ma") || "").toUpperCase();
  const appliedCoupon = COUPONS[initialCoupon] || null;

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [addressAreas, setAddressAreas] = useState<AddressProvince[]>([]);
  const [addressLoading, setAddressLoading] = useState(true);
  const [addressLoadFailed, setAddressLoadFailed] = useState(false);
  const [provinceCode, setProvinceCode] = useState("");
  const [wardCode, setWardCode] = useState("");
  const [addressDetails, setAddressDetails] = useState("");
  const [manualAddress, setManualAddress] = useState("");
  const [savedFullAddress, setSavedFullAddress] = useState("");
  const [editingAddress, setEditingAddress] = useState(false);
  const [addressLoadAttempt, setAddressLoadAttempt] = useState(0);
  const [orderNotes, setOrderNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"cod" | "vietqr" | "deposit">("cod");
  const [idempotencyKey, setIdempotencyKey] = useState("");

  const [completedOrder, setCompletedOrder] = useState<SavedOrder | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const hasCustomBouquet = cart.some((item) => item.productId === "custom-bouquet");

  const selectedProvince = addressAreas.find((area) => area.code === provinceCode);
  const selectedWard = selectedProvince?.wards.find((area) => area.code === wardCode);

  useEffect(() => {
    let cancelled = false;
    setAddressLoading(true);
    setAddressLoadFailed(false);
    fetch("/data/vietnam-administrative-units.json", { cache: "force-cache" })
      .then((response) => {
        if (!response.ok) throw new Error("Không tải được danh sách địa chỉ.");
        return response.json();
      })
      .then((data: AddressProvince[]) => {
        if (cancelled) return;
        if (!Array.isArray(data) || data.length === 0) {
          throw new Error("Danh sách địa chỉ không hợp lệ.");
        }
        setAddressAreas(data);
        setAddressLoading(false);
      })
      .catch(() => {
        if (cancelled) return;
        setAddressLoadFailed(true);
        setAddressLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [addressLoadAttempt]);

  useEffect(() => {
    if (authLoading) return;
    try {
      const storageKey = user ? `${SAVED_ADDRESS_KEY}:${user.id}` : SAVED_ADDRESS_KEY;
      const legacyKey = user
        ? `${LEGACY_SAVED_ADDRESS_KEY}:${user.id}`
        : LEGACY_SAVED_ADDRESS_KEY;
      const savedAddress =
        localStorage.getItem(storageKey) ||
        localStorage.getItem(legacyKey) ||
        user?.address ||
        "";
      let parsedAddress: {
        version?: number;
        provinceCode?: string;
        wardCode?: string;
        details?: string;
        fullAddress?: string;
      } | null = null;
      try {
        const parsed = JSON.parse(savedAddress);
        if (parsed && typeof parsed === "object" && parsed.version === 1) {
          parsedAddress = parsed;
        }
      } catch {
        // Older saved addresses are plain text; keep them editable below.
      }
      setProvinceCode((current) => current || parsedAddress?.provinceCode || "");
      setWardCode((current) => current || parsedAddress?.wardCode || "");
      const fullAddress = parsedAddress
        ? parsedAddress.fullAddress || user?.address ||
          (!parsedAddress.provinceCode && !parsedAddress.wardCode ? parsedAddress.details : "") || ""
        : savedAddress;
      setSavedFullAddress(fullAddress);
      setManualAddress((current) => current || fullAddress);
      if (parsedAddress?.provinceCode && parsedAddress.wardCode) {
        setAddressDetails((current) => current || parsedAddress.details || "");
      }
    } catch {
      setSavedFullAddress(user?.address || "");
    }
    if (!user) return;
    setCustomerName((prev) => prev || user.name || "");
    setPhone((prev) => prev || (user.phone || "").replace(/\s+/g, ""));
  }, [authLoading, user]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("decorex_pending_order_key");
      const key = stored || crypto.randomUUID();
      if (!stored) localStorage.setItem("decorex_pending_order_key", key);
      setIdempotencyKey(key);
    } catch {
      setIdempotencyKey(crypto.randomUUID());
    }
  }, []);

  useEffect(() => {
    if (hasCustomBouquet && paymentMethod === "cod") setPaymentMethod("deposit");
    if (!hasCustomBouquet && paymentMethod === "deposit") setPaymentMethod("cod");
  }, [hasCustomBouquet, paymentMethod]);

  const discount =
    appliedCoupon?.type === "percent"
      ? Math.round((cartSubtotal * appliedCoupon.value) / 100)
      : 0;
  const shippingFee = SITE_CONFIG.standardShippingFee;
  const total = Math.max(0, cartSubtotal - discount + shippingFee);
  const customMerchandise = cart
    .filter((item) => item.productId === "custom-bouquet")
    .reduce(
      (sum, item) => sum + (item.basePrice + item.extraPrice) * item.quantity,
      0
    );
  const customDiscount =
    cartSubtotal > 0 ? Math.round((discount * customMerchandise) / cartSubtotal) : 0;
  const depositAmount = Math.round(
    (Math.max(0, customMerchandise - customDiscount) *
      SITE_CONFIG.customBouquetDepositPercent) /
      100
  );
  const paymentDueNow =
    paymentMethod === "deposit"
      ? depositAmount
      : paymentMethod === "vietqr"
        ? total
        : 0;

  const usingSavedAddress = Boolean(savedFullAddress && !editingAddress);
  const getDeliveryAddress = () => {
    if (usingSavedAddress) return savedFullAddress;
    if (addressLoadFailed) return manualAddress.trim();
    if (!selectedProvince || !selectedWard || !addressDetails.trim()) return "";
    return [addressDetails.trim(), selectedWard.label, selectedProvince.label]
      .filter(Boolean)
      .join(", ");
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (submittingRef.current) return;
    setSubmitError(null);

    const confirmedAddress = getDeliveryAddress();
    if (!confirmedAddress) {
      setSubmitError(
        addressLoadFailed
          ? "Vui lòng nhập địa chỉ giao hàng đầy đủ."
          : "Vui lòng chọn tỉnh/thành, phường/xã và nhập số nhà, đường hoặc thôn/xóm."
      );
      return;
    }

    const form = e.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const requestIdempotencyKey = idempotencyKey || crypto.randomUUID();

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          phone: phone.trim(),
          email: user?.email || "",
          address: confirmedAddress,
          shippingMethod: "Giao tiêu chuẩn toàn quốc (2–4 ngày)",
          paymentMethod:
            paymentMethod === "deposit"
              ? "deposit_vietqr"
              : paymentMethod === "vietqr"
                ? "vietqr"
                : "cod",
          isGiftHidePrice: false,
          deliveryDate: orderNotes.trim()
            ? `Ghi chú: ${orderNotes.trim()}`
            : "Sớm nhất có thể",
          couponCode: appliedCoupon ? initialCoupon : "",
          idempotencyKey: requestIdempotencyKey,
          items: cart,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        setSubmitError(data.error || "Không thể gửi đơn hàng lúc này.");
        return;
      }

      try {
        const storageKey = user ? `${SAVED_ADDRESS_KEY}:${user.id}` : SAVED_ADDRESS_KEY;
        if (!usingSavedAddress) {
          localStorage.setItem(storageKey, JSON.stringify({
            version: 1,
            provinceCode: addressLoadFailed ? "" : provinceCode,
            wardCode: addressLoadFailed ? "" : wardCode,
            details: addressLoadFailed ? manualAddress.trim() : addressDetails.trim(),
            fullAddress: confirmedAddress,
          }));
        }
      } catch {
        // The address is also saved to the signed-in account by the order API.
      }
      updateAddress(confirmedAddress);

      const newOrder: SavedOrder = {
        orderCode: data.order.orderCode,
        createdAt: new Date(data.order.createdAt).toLocaleString("vi-VN"),
        customerName: data.order.customerName,
        phone: data.order.phone,
        address: data.order.address,
        shippingMethod: data.order.shippingMethod,
        paymentMethod: data.order.paymentMethod,
        paymentStatus: data.order.paymentStatus,
        amountPaid: data.order.amountPaid || 0,
        depositRequired: data.order.depositRequired,
        depositAmount: data.order.depositAmount,
        paymentDueNow: data.order.paymentDueNow,
        paymentDueOnDelivery: data.order.paymentDueOnDelivery,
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
      const nextKey = crypto.randomUUID();
      setIdempotencyKey(nextKey);
      try {
        localStorage.setItem("decorex_pending_order_key", nextKey);
      } catch {
        // Cart and order are already saved on the server.
      }
    } catch {
      setSubmitError("Mất kết nối tới máy chủ. Vui lòng thử lại.");
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <div className="relative min-h-dvh pt-[88px] pb-16">
      <div className="relative mx-auto max-w-[1140px] px-4 sm:px-6 lg:px-8">
        {completedOrder ? (
          <div className="liquid-glass-card mx-auto mt-6 max-w-[680px] p-7 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#6F8267]/20 text-[#5C164E]">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#5C164E]/75">
              Đặt hàng thành công
            </p>
            <h1 className="font-display mt-1 text-4xl font-bold italic text-[#5C164E]">
              Cảm ơn {completedOrder.customerName} thật nhiều!
            </h1>
            <p className="mt-2 text-sm text-[#5C164E]/85">
              Mã đơn hàng của bạn là{" "}
              <strong className="text-[#5C164E]">
                #{completedOrder.orderCode}
              </strong>
              . DecoreX sẽ nhắn Zalo xác nhận đơn và chụp ảnh thành phẩm trước
              khi gửi nhé.
            </p>

            <div className="liquid-glass-subcard mt-6 p-5 text-left text-xs text-[#5C164E]">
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
                {completedOrder.paymentDueNow > 0 && (
                  <p className="sm:col-span-2">
                    <strong>Cần chuyển trước:</strong>{" "}
                    {formatVND(completedOrder.paymentDueNow)}
                  </p>
                )}
                {completedOrder.paymentDueOnDelivery > 0 && (
                  <p className="sm:col-span-2">
                    <strong>Còn thanh toán khi nhận:</strong>{" "}
                    {formatVND(completedOrder.paymentDueOnDelivery)}
                  </p>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between border-t border-white/65 pt-3 text-base font-bold">
                <span>Tổng cộng</span>
                <span>{formatVND(completedOrder.total)}</span>
              </div>
            </div>

            {completedOrder.paymentDueNow > 0 ? (
              <div className="liquid-glass-subcard mt-4 grid gap-4 p-4 text-left sm:grid-cols-[180px_1fr] sm:items-center">
                <img
                  src={`/api/payment-qr?amount=${completedOrder.paymentDueNow}&code=${encodeURIComponent(completedOrder.orderCode)}`}
                  alt={`Mã VietQR TPBank cho đơn ${completedOrder.orderCode}`}
                  className="mx-auto w-full max-w-[180px] rounded-xl border border-white/80 bg-white p-2"
                  onError={(event) => {
                    if (!event.currentTarget.src.endsWith("/images/payment/vietqr-receiver.png")) {
                      event.currentTarget.src = "/images/payment/vietqr-receiver.png";
                    }
                  }}
                />
                <div className="text-xs leading-relaxed text-[#5C164E]">
                  <p className="font-bold">Quét mã để chuyển khoản</p>
                  <p className="mt-1">Ngân hàng: {PAYMENT_BANK.name} • Người nhận: {PAYMENT_BANK.accountHolder}</p>
                  <p>Số tài khoản: <strong>{PAYMENT_BANK.accountNumber}</strong></p>
                  <p>Số tiền: <strong>{formatVND(completedOrder.paymentDueNow)}</strong></p>
                  <p>Nội dung: <strong>DECOREX {completedOrder.orderCode}</strong></p>
                  <button
                    type="button"
                    className="mt-1 min-h-9 rounded-md px-2 font-bold underline underline-offset-4"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(`DECOREX ${completedOrder.orderCode}`);
                        showToast("Đã sao chép nội dung chuyển khoản");
                      } catch {
                        showToast("Bạn có thể chọn và sao chép nội dung chuyển khoản ở trên.");
                      }
                    }}
                  >
                    Sao chép nội dung chuyển khoản
                  </button>
                  <p className="mt-2 text-[#6E3963]">
                    Kiểm tra số tài khoản, số tiền và nội dung trong ứng dụng ngân hàng trước khi xác nhận chuyển. Nếu ứng dụng không tự điền, nhập đúng như trên. Nếu trạng thái chưa cập nhật,
                    nhắn Zalo cho shop kèm mã đơn để được kiểm tra.
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 rounded-xl bg-white/45 px-4 py-3 text-left text-xs leading-relaxed text-[#5C164E]">
                Đơn hàng thanh toán bằng tiền mặt khi nhận. Phí giao hàng khách thanh toán theo mức phí hiển thị trong đơn; shop cảm ơn bạn đã thông cảm.
              </p>
            )}

            <div className="mt-7 flex flex-wrap justify-center gap-3">
              {user && (
                <Link
                  href="/tai-khoan"
                  className="btn-plum-solid px-7 py-3 text-xs font-semibold"
                >
                  Theo dõi trạng thái đơn hàng
                </Link>
              )}
              <a
                href={SITE_CONFIG.zalo}
                target="_blank"
                rel="noreferrer"
                className="rounded-xl border border-[#5C164E]/45 bg-white/55 px-6 py-3 text-xs font-semibold text-[#5C164E] hover:bg-white/80"
              >
                Hỏi về đơn qua Zalo
              </a>
              <Link
                href="/san-pham"
                className="rounded-xl border border-[#5C164E]/45 bg-white/55 px-6 py-3 text-xs font-semibold text-[#5C164E] hover:bg-white/80"
              >
                Tiếp tục khám phá đồ len
              </Link>
            </div>
          </div>
        ) : cart.length === 0 ? (
          <div className="liquid-glass-card mx-auto mt-10 max-w-[540px] px-6 py-12 text-center">
            <h1 className="font-display text-4xl font-bold italic text-[#5C164E]">
              Chưa có sản phẩm để đặt hàng
            </h1>
            <p className="mt-2 text-sm text-[#5C164E]/80">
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
                <h1 className="font-display text-[46px] font-bold italic leading-none tracking-[-0.02em] text-[#5C164E] sm:text-[56px]">
                  Đặt hàng
                </h1>
                <CheckoutYarnSwirl />
              </div>

              {/* Subtle 1-line account helper pill */}
              {user ? (
                <Link
                  href="/tai-khoan"
                  className="liquid-glass-nav-pill inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-[#5C164E]"
                >
                  <UserCheck className="h-3.5 w-3.5" />
                  <span>{user.name}</span>
                </Link>
              ) : (
                <Link
                  href="/dang-nhap?next=/thanh-toan"
                  className="liquid-glass-nav-pill px-3.5 py-1.5 text-xs font-semibold text-[#5C164E] hover:bg-white/65"
                >
                  Đã có tài khoản? Đăng nhập →
                </Link>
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
                  <Truck strokeWidth={1.8} className="h-6 w-6 text-[#5C164E]" />
                  <h2 className="font-display text-[25px] font-bold text-[#5C164E]">
                    Thông tin giao hàng
                  </h2>
                </div>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label
                      htmlFor="checkout-fullname"
                      className="mb-1.5 block text-[13.5px] font-semibold text-[#5C164E]"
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
                      className="mb-1.5 block text-[13.5px] font-semibold text-[#5C164E]"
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

                  <div className="space-y-3">
                    <p className="block text-[13.5px] font-semibold text-[#5C164E]">
                      Địa chỉ giao hàng *
                    </p>
                    {savedFullAddress && (
                      <div className="rounded-lg border border-white/60 bg-white/40 px-3 py-2 text-sm leading-relaxed text-[#5C164E]">
                        <p className="font-semibold">Địa chỉ đã lưu</p>
                        <p>{savedFullAddress}</p>
                        <button type="button" onClick={() => setEditingAddress(!editingAddress)}
                          className="min-h-9 font-semibold underline underline-offset-4">
                          {editingAddress ? "Dùng lại địa chỉ đã lưu" : "Đổi địa chỉ"}
                        </button>
                      </div>
                    )}
                    {!usingSavedAddress && addressLoading && (
                      <p className="text-xs text-[#6E3963]" role="status">
                        Đang tải danh sách tỉnh/thành và phường/xã…
                      </p>
                    )}
                    {!usingSavedAddress && (addressLoadFailed ? (
                      <div className="space-y-2">
                        <p className="text-xs leading-5 text-[#8A3F35]" role="alert">
                          Chưa tải được danh sách địa chỉ. Bạn có thể thử lại hoặc nhập địa chỉ đầy đủ bên dưới.
                        </p>
                        <button
                          type="button"
                          onClick={() => setAddressLoadAttempt((attempt) => attempt + 1)}
                          className="rounded-lg border border-[#D6C4B8] bg-white/50 px-3 py-2 text-xs font-semibold text-[#5C164E]"
                        >
                          Tải lại danh sách địa chỉ
                        </button>
                        <label
                          htmlFor="checkout-address-manual"
                          className="block text-xs font-semibold text-[#5C164E]"
                        >
                          Địa chỉ đầy đủ (số nhà, đường, thôn/xóm, phường/xã, tỉnh/thành) *
                        </label>
                        <textarea
                          id="checkout-address-manual"
                          name="address"
                          rows={3}
                          autoComplete="street-address"
                          required
                          minLength={8}
                          value={manualAddress}
                          onChange={(e) => setManualAddress(e.target.value)}
                          placeholder="Ví dụ: Số nhà…, đường…, phường/xã…, tỉnh/thành…"
                          className="liquid-glass-input resize-y"
                        />
                      </div>
                    ) : (
                      <>
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div>
                            <label
                              htmlFor="checkout-province"
                              className="mb-1.5 block text-xs font-semibold text-[#5C164E]"
                            >
                              Tỉnh / Thành phố *
                            </label>
                            <select
                              id="checkout-province"
                              name="province"
                              required
                              value={provinceCode}
                              disabled={addressLoading || addressAreas.length === 0}
                              onChange={(e) => {
                                setProvinceCode(e.target.value);
                                setWardCode("");
                              }}
                              className="liquid-glass-input"
                            >
                              <option value="">Chọn tỉnh/thành</option>
                              {addressAreas.map((area) => (
                                <option key={area.code} value={area.code}>
                                  {area.label}
                                </option>
                              ))}
                            </select>
                          </div>
                          <div>
                            <label
                              htmlFor="checkout-ward"
                              className="mb-1.5 block text-xs font-semibold text-[#5C164E]"
                            >
                              Phường / Xã / Đặc khu *
                            </label>
                            <select
                              id="checkout-ward"
                              name="ward"
                              required
                              value={wardCode}
                              disabled={!selectedProvince}
                              onChange={(e) => setWardCode(e.target.value)}
                              className="liquid-glass-input"
                            >
                              <option value="">
                                {selectedProvince ? "Chọn phường/xã" : "Chọn tỉnh/thành trước"}
                              </option>
                              {(selectedProvince?.wards || []).map((area) => (
                                <option key={area.code} value={area.code}>
                                  {area.label}
                                </option>
                              ))}
                            </select>
                          </div>
                        </div>
                        <div>
                          <label
                            htmlFor="checkout-address-details"
                            className="mb-1.5 block text-xs font-semibold text-[#5C164E]"
                          >
                            Số nhà, đường, ngõ, thôn/xóm hoặc tổ dân phố *
                          </label>
                          <textarea
                            id="checkout-address-details"
                            name="addressDetails"
                            rows={2}
                            autoComplete="street-address"
                            required
                            minLength={3}
                            value={addressDetails}
                            onChange={(e) => setAddressDetails(e.target.value)}
                            placeholder="Ví dụ: Số 12, ngõ 5, thôn Đông"
                            className="liquid-glass-input resize-y"
                          />
                        </div>
                        <p className="text-[11px] leading-5 text-[#5C164E]/70">
                          Chọn địa chỉ hành chính hiện hành; không cần nhập lại quận/huyện. Sau khi đặt hàng, địa chỉ được lưu để tự điền lần sau.
                        </p>
                        {selectedProvince && selectedWard && addressDetails.trim() && (
                          <p className="rounded-lg border border-white/60 bg-white/35 px-3 py-2 text-[11px] leading-5 text-[#5C164E]">
                            Địa chỉ giao: {addressDetails.trim()}, {selectedWard.label}, {selectedProvince.label}
                          </p>
                        )}
                      </>
                    ))}
                  </div>

                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="mb-1.5 block text-[13.5px] font-semibold text-[#5C164E]"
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
                  <div className="flex items-center gap-2.5">
                    <Wallet strokeWidth={1.8} className="h-5 w-5 text-[#5C164E]" />
                    <h2 className="font-display text-[25px] font-bold text-[#5C164E]">
                      Thanh toán
                    </h2>
                  </div>

                  <div className="mt-3 space-y-2">
                    {hasCustomBouquet ? (
                      <label className="liquid-glass-subcard flex cursor-pointer items-start gap-3 px-4 py-3 text-[14px] font-medium text-[#5C164E]">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "deposit"}
                          onChange={() => setPaymentMethod("deposit")}
                          className="mt-1 accent-[#5C164E]"
                        />
                        <span>
                          <strong className="block">
                            Đặt cọc {SITE_CONFIG.customBouquetDepositPercent}% qua VietQR (bắt buộc)
                          </strong>
                          <span className="mt-1 block text-xs leading-relaxed text-[#6E3963]">
                            Xưởng chỉ nhận làm sau khi shop xác nhận tiền cọc. Phần còn lại và phí giao hàng thanh toán khi nhận.
                          </span>
                        </span>
                      </label>
                    ) : (
                      <label className="liquid-glass-subcard flex cursor-pointer items-center gap-3 px-4 py-3 text-[14px] font-medium text-[#5C164E]">
                        <input
                          type="radio"
                          name="payment"
                          checked={paymentMethod === "cod"}
                          onChange={() => setPaymentMethod("cod")}
                          className="accent-[#5C164E]"
                        />
                        <span>Tiền mặt khi nhận hàng (COD)</span>
                      </label>
                    )}

                    <label className="liquid-glass-subcard flex cursor-pointer items-start gap-3 px-4 py-3 text-[14px] font-medium text-[#5C164E]">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === "vietqr"}
                        onChange={() => setPaymentMethod("vietqr")}
                        className="mt-1 accent-[#5C164E]"
                      />
                      <span>
                        <strong className="block">Chuyển khoản toàn bộ qua VietQR</strong>
                        <span className="mt-1 block text-xs text-[#6E3963]">
                          Mã QR và nội dung chuyển khoản sẽ hiện sau khi tạo đơn.
                        </span>
                      </span>
                      <QrCode className="ml-auto mt-0.5 h-4 w-4 shrink-0 text-[#5C164E]" />
                    </label>
                  </div>

                  {(paymentMethod === "deposit" || paymentMethod === "vietqr") && (
                    <div className="liquid-glass-subcard mt-3 p-3 text-xs leading-relaxed text-[#5C164E]">
                      <p>Số tiền cần chuyển sau khi tạo đơn: <strong>{formatVND(paymentDueNow)}</strong></p>
                      <p className="mt-1">Bấm tạo đơn để lấy mã đơn và hướng dẫn chuyển khoản.</p>
                    </div>
                  )}
                </div>
              </section>

              {/* RIGHT CARD: Đơn hàng của bạn */}
              <section className="liquid-glass-card p-6 sm:p-7">
                <div className="flex items-center gap-2.5">
                  <ShoppingCart
                    strokeWidth={1.8}
                    className="h-6 w-6 text-[#5C164E]"
                  />
                  <h2 className="font-display text-[25px] font-bold text-[#5C164E]">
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
                            <VariantPhoto focus={item.imageFocus}
                              src={item.image}
                              alt={item.name}
                              className="h-[76px] w-[76px] shrink-0 rounded-[12px] border border-white/85 bg-white/65 object-contain shadow-xs"
                            />
                          ) : (
                            <div className="flex h-[76px] w-[76px] shrink-0 items-center justify-center rounded-[12px] border border-white/85 bg-white/65 px-2 text-center text-[10px] font-medium text-[#5C164E]/70">
                              Chưa ảnh
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="font-display line-clamp-2 text-[19px] font-bold leading-snug text-[#5C164E]">
                              {item.name}
                            </p>
                            <p className="mt-1 text-xs text-[#5C164E]">
                              {[item.colorName, item.packagingLabel].filter(Boolean).join(" · ")}
                              {item.imageIsReference && <strong className="block">Ảnh minh họa chung</strong>}
                            </p>
                            <p className="mt-1 text-[16px] font-bold text-[#5C164E]">
                              {formatVND(unitTotal)}
                            </p>
                          </div>
                        </div>

                        <span className="shrink-0 text-[15px] font-semibold text-[#5C164E]">
                          × {item.quantity}
                        </span>
                      </li>
                    );
                  })}
                </ul>

                <div className="mt-4 space-y-2.5 border-t border-white/65 pt-4 text-[15.5px] text-[#5C164E]">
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
                    <span>Phí giao hàng khách thanh toán</span>
                    <span className="font-bold">
                      {shippingFee === 0 ? "0đ" : formatVND(shippingFee)}
                    </span>
                  </div>
                  <p className="rounded-lg bg-white/40 px-3 py-2 text-[11px] leading-relaxed text-[#6E3963]">
                    {`Phí giao hàng tiêu chuẩn ${formatVND(shippingFee)} do khách thanh toán và đã cộng vào tổng đơn. Shop cảm ơn bạn đã thông cảm cho chi phí vận chuyển.`}
                  </p>

                  <div className="flex items-baseline justify-between border-t border-white/65 pt-3.5">
                    <span className="font-display text-[24px] font-bold text-[#5C164E]">
                      Tổng cộng
                    </span>
                    <span className="text-[26px] font-bold tracking-tight text-[#5C164E]">
                      {formatVND(total)}
                    </span>
                  </div>
                  {paymentMethod === "deposit" && (
                    <div className="rounded-xl border border-[#DFAA3B]/45 bg-[#FFF8E8]/75 px-3 py-2.5 text-xs text-[#5C164E]">
                      <div className="flex justify-between gap-3">
                        <span>Cọc {SITE_CONFIG.customBouquetDepositPercent}% giá trị bó tự mix</span>
                        <strong>{formatVND(depositAmount)}</strong>
                      </div>
                      <div className="mt-1 flex justify-between gap-3">
                        <span>Còn thanh toán khi nhận (gồm phí giao hàng)</span>
                        <strong>{formatVND(Math.max(0, total - depositAmount))}</strong>
                      </div>
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-plum-solid mt-6 flex w-full items-center justify-center gap-2.5 py-3.5 text-[16.5px] font-semibold disabled:opacity-60"
                >
                  <span>
                    {submitting
                      ? "Đang gửi đơn hàng..."
                      : paymentMethod === "deposit"
                        ? "Tạo đơn & xem thông tin cọc"
                        : paymentMethod === "vietqr"
                          ? "Tạo đơn & chuyển khoản VietQR"
                          : "Đặt hàng — trả tiền khi nhận"}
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
        <div className="flex min-h-dvh items-center justify-center text-sm text-[#5C164E]">
          Đang tải trang đặt hàng DecoreX...
        </div>
      }
    >
      <CheckoutContent />
    </Suspense>
  );
}
