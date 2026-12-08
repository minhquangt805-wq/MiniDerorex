"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  Clock,
  LogOut,
  MapPin,
  Package,
  Phone,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  Truck,
  User,
  Wand2,
  XCircle,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { VISIBLE_PRODUCTS, formatVND } from "@/data/catalog";
import type { OrderStatus, ServerOrder } from "@/lib/serverStore";

const STATUS_BADGE: Record<
  OrderStatus,
  { label: string; badgeClass: string; step: number }
> = {
  pending: {
    label: "Chờ xác nhận",
    badgeClass: "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
    step: 1,
  },
  crafting: {
    label: "Đang móc & gói",
    badgeClass: "bg-white/40 text-[#5C164E] border-[#D8C2DF]",
    step: 2,
  },
  shipping: {
    label: "Đang giao hàng",
    badgeClass: "bg-[#E0F2FE] text-[#075985] border-[#7DD3FC]",
    step: 3,
  },
  completed: {
    label: "Hoàn thành",
    badgeClass: "bg-[#DCFCE7] text-[#166534] border-[#86EFAC]",
    step: 4,
  },
  cancelled: {
    label: "Đã hủy",
    badgeClass: "bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]",
    step: 0,
  },
};

const STEPS = [
  { key: 1, label: "Chờ xác nhận", icon: Clock },
  { key: 2, label: "Đang móc & gói", icon: Package },
  { key: 3, label: "Đang giao", icon: Truck },
  { key: 4, label: "Hoàn thành", icon: CheckCircle2 },
];

export default function CustomerAccountPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { showToast } = useStore();
  const [orders, setOrders] = useState<ServerOrder[]>([]);
  const [fetching, setFetching] = useState(false);
  const [cancellingCode, setCancellingCode] = useState<string | null>(null);

  const loadOrders = useCallback(async () => {
    if (!user) return;
    setFetching(true);
    try {
      const res = await fetch("/api/orders", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setOrders(Array.isArray(data.orders) ? data.orders : []);
      }
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && user) {
      loadOrders();
    }
  }, [loading, user, loadOrders]);

  const handleCancelOrder = async (orderCode: string) => {
    setCancellingCode(orderCode);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderCode)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: "cancelled" }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể hủy đơn lúc này.");
      } else {
        showToast(`Đã hủy đơn hàng #${orderCode}`);
        await loadOrders();
      }
    } finally {
      setCancellingCode(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    showToast("Đã đăng xuất tài khoản DecoreX");
    router.push("/dang-nhap");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1160px] px-4 pt-[110px] pb-20 text-center text-sm text-[#6E3963]">
        Đang kiểm tra phiên đăng nhập...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-[580px] px-4 pt-[110px] pb-16 text-center">
        <div className="glass-card p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/40 text-[#5C164E]">
            <User className="h-7 w-7" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-bold italic text-[#5C164E]">
            Đăng Nhập Để Xem Đơn Hàng
          </h1>
          <p className="mt-2 text-sm text-[#5C164E]">
            Vui lòng đăng nhập tài khoản Khách hàng hoặc Quản trị để xem lịch sử
            đặt hàng và theo dõi tiến độ giao hoa len.
          </p>
          <Link
            href="/dang-nhap?next=/tai-khoan"
            className="mt-6 inline-flex items-center gap-2 rounded-[5px] bg-[#5C164E] px-7 py-3 text-sm font-semibold text-[#FBF6F0] hover:bg-[#440F3A]"
          >
            <span>Đi tới trang Đăng nhập</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1180px] px-4 pt-[92px] pb-12 sm:px-6 lg:px-8">
      {/* Top Profile Banner */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-card p-6 shadow-2xs">
        <div className="flex items-center gap-4">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#5C164E] font-display text-2xl font-bold text-[#FBF6F0]">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-3xl font-bold text-[#5C164E]">
                {user.name}
              </h1>
              <span
                className={`inline-flex items-center gap-1 rounded px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                  user.role === "admin"
                    ? "bg-[#5C164E] text-[#F6D58E]"
                    : "bg-white/40 text-[#5C164E]"
                }`}
              >
                {user.role === "admin" ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Admin
                  </>
                ) : (
                  <>
                    <ShoppingBag className="h-3.5 w-3.5" />
                    Khách hàng
                  </>
                )}
              </span>
            </div>
            <p className="mt-1 text-xs text-[#5C164E]">
              {user.email}
              {user.phone ? ` • ${user.phone}` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {user.role === "admin" && (
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-[5px] bg-[#DFAA3B] px-4 py-2 text-xs font-bold text-[#440F3A] hover:bg-[#E7B657]"
            >
              <ShieldCheck className="h-4 w-4" />
              <span>Mở trang Quản trị Admin</span>
            </Link>
          )}
          <Link
            href="/dat-theo-yeu-cau"
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/55 bg-white/35 px-4 py-2 text-xs font-semibold text-[#5C164E] hover:border-[#5C164E]"
          >
            <Wand2 className="h-3.5 w-3.5 text-[#DFAA3B]" />
            <span>Tự mix bó hoa</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/55 px-4 py-2 text-xs font-semibold text-[#991B1B] hover:bg-[#FEF2F2]"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Account Area */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Left: Saved Profile Info */}
        <aside className="space-y-4 lg:col-span-4">
          <div className="glass-card p-5">
            <h2 className="font-display text-2xl font-bold text-[#5C164E]">
              Thông Tin Giao Hàng
            </h2>
            <ul className="mt-4 space-y-3 text-xs text-[#5C164E]">
              <li className="flex items-start gap-2.5">
                <User className="mt-0.5 h-4 w-4 shrink-0 text-[#5C164E]" />
                <div>
                  <p className="text-[11px] text-[#6E3963]">Họ tên</p>
                  <p className="font-semibold text-[#5C164E]">{user.name}</p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-[#5C164E]" />
                <div>
                  <p className="text-[11px] text-[#6E3963]">Số điện thoại</p>
                  <p className="font-semibold text-[#5C164E]">
                    {user.phone || "Chưa cập nhật"}
                  </p>
                </div>
              </li>
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#5C164E]" />
                <div>
                  <p className="text-[11px] text-[#6E3963]">Địa chỉ mặc định</p>
                  <p className="font-semibold text-[#5C164E]">
                    {user.address || "Nhập trực tiếp khi đặt hàng"}
                  </p>
                </div>
              </li>
            </ul>
            <p className="mt-4 liquid-glass-subcard p-3 text-[11px] text-[#5C164E]">
              Thông tin này sẽ được tự động điền sẵn mỗi khi bạn đặt hàng tại
              trang <strong>Thanh toán</strong>.
            </p>
          </div>
        </aside>

        {/* Right: Live Order Tracking List */}
        <section className="lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-3xl font-bold text-[#5C164E]">
                {user.role === "admin"
                  ? `Tất Cả Đơn Hàng (${orders.length})`
                  : `Đơn Hàng Của Bạn (${orders.length})`}
              </h2>
              <p className="text-xs text-[#6E3963]">
                Trạng thái cập nhật trực tiếp từ xưởng DecoreX
              </p>
            </div>
            <button
              type="button"
              onClick={loadOrders}
              disabled={fetching}
              className="inline-flex items-center gap-1.5 rounded-[5px] border border-white/55 bg-white/35 px-3.5 py-2 text-xs font-semibold text-[#5C164E] hover:border-[#5C164E]"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${fetching ? "animate-spin" : ""}`}
              />
              <span>Làm mới</span>
            </button>
          </div>

          {orders.length === 0 ? (
            <div className="glass-card p-10 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-[#6E3963]" />
              <p className="font-display mt-3 text-2xl font-bold text-[#5C164E]">
                Bạn chưa có đơn hàng nào
              </p>
              <p className="mt-1 text-xs text-[#5C164E]">
                Khám phá {VISIBLE_PRODUCTS.length} mẫu hoa len có sẵn hoặc tự tay mix bó hoa len tặng
                người thương nhé!
              </p>
              <div className="mt-5 flex flex-wrap justify-center gap-3">
                <Link
                  href="/san-pham"
                  className="rounded-[5px] bg-[#5C164E] px-6 py-2.5 text-xs font-semibold text-[#FBF6F0] hover:bg-[#440F3A]"
                >
                  Xem cửa hàng
                </Link>
                <Link
                  href="/dat-theo-yeu-cau"
                  className="rounded-[5px] border border-[#5C164E] px-6 py-2.5 text-xs font-semibold text-[#5C164E] hover:bg-white/40"
                >
                  Tự mix bó hoa
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => {
                const meta =
                  STATUS_BADGE[order.status] || STATUS_BADGE.pending;
                return (
                  <article
                    key={order.orderCode}
                    className="glass-card p-5 shadow-2xs"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/55 pb-3">
                      <div>
                        <span className="font-mono text-sm font-bold text-[#5C164E]">
                          #{order.orderCode}
                        </span>
                        <span className="ml-2 text-xs text-[#6E3963]">
                          {new Date(order.createdAt).toLocaleString("vi-VN")}
                        </span>
                      </div>
                      <span
                        className={`inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-bold ${meta.badgeClass}`}
                      >
                        {meta.label}
                      </span>
                    </div>

                    {/* Visual Progress Steps (for active orders) */}
                    {order.status !== "cancelled" && (
                      <div className="mt-4 grid grid-cols-4 gap-2">
                        {STEPS.map((st) => {
                          const Icon = st.icon;
                          const reached = meta.step >= st.key;
                          return (
                            <div
                              key={st.key}
                              className={`flex flex-col items-center rounded-xl p-2 text-center ${
                                reached
                                  ? "bg-white/40 text-[#5C164E]"
                                  : "bg-white/35 text-[#A892A0]"
                              }`}
                            >
                              <Icon className="h-4 w-4" />
                              <span className="mt-1 text-[10.5px] font-semibold leading-tight">
                                {st.label}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Items list */}
                    <ul className="mt-4 space-y-2.5">
                      {order.items.map((it) => (
                        <li
                          key={it.key}
                          className="flex items-start gap-3 liquid-glass-subcard p-2.5"
                        >
                          {it.image && (
                            <img
                              src={it.image}
                              alt={it.name}
                              className="h-14 w-14 shrink-0 rounded-lg object-cover"
                            />
                          )}
                          <div className="min-w-0 flex-1 text-xs">
                            <p className="font-semibold text-[#5C164E]">
                              {it.name} × {it.quantity}
                            </p>
                            <p className="text-[11px] text-[#5C164E]">
                              {it.colorName}
                              {it.packagingLabel
                                ? ` • ${it.packagingLabel}`
                                : ""}
                            </p>
                            {it.cardMessage && (
                              <p className="mt-0.5 italic text-[#5C164E]">
                                Thiệp: &ldquo;{it.cardMessage}&rdquo;
                              </p>
                            )}
                          </div>
                          <span className="shrink-0 text-xs font-bold text-[#5C164E]">
                            {formatVND(
                              (it.basePrice + it.extraPrice) * it.quantity
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>

                    {order.adminNote && (
                      <div className="mt-3 rounded-xl border border-white/60 bg-white/40/60 px-3.5 py-2 text-xs text-[#5C164E]">
                        <strong>Phản hồi từ xưởng DecoreX:</strong>{" "}
                        {order.adminNote}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/55 pt-3 text-xs">
                      <div className="text-[#5C164E]">
                        <span>{order.paymentMethod}</span> •{" "}
                        <span>{order.address}</span>
                      </div>
                      <div className="flex items-center gap-3">
                        {order.status === "pending" && (
                          <button
                            type="button"
                            disabled={cancellingCode === order.orderCode}
                            onClick={() => handleCancelOrder(order.orderCode)}
                            className="inline-flex items-center gap-1 rounded-[5px] border border-[#FCA5A5] px-3 py-1.5 text-[11px] font-semibold text-[#991B1B] hover:bg-[#FEF2F2] disabled:opacity-50"
                          >
                            <XCircle className="h-3.5 w-3.5" />
                            <span>Hủy đơn</span>
                          </button>
                        )}
                        <span className="text-sm font-bold text-[#5C164E]">
                          Tổng: {formatVND(order.total)}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
