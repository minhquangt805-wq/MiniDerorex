"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle2,
  ClipboardList,
  Clock,
  Lock,
  LogOut,
  Eye,
  MousePointerClick,
  Package,
  RefreshCw,
  Search,
  ShieldAlert,
  ShieldCheck,
  Store,
  TrendingUp,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { PRODUCTS, SUPPLIERS, TOTAL_VARIANTS, formatVND } from "@/data/catalog";
import type { OrderStatus, PaymentStatus, ServerOrder } from "@/lib/serverStore";

interface AdminStats {
  totalOrders: number;
  pendingCount: number;
  customerCount: number;
  totalRevenue: number;
  totalSubtotal: number;
  totalCommission25: number;
  totalSupplierPayout75: number;
  uniqueVisitors: number;
  pageViews: number;
}

const STATUS_OPTIONS: { value: OrderStatus; label: string; pill: string }[] = [
  {
    value: "pending",
    label: "Chờ xác nhận",
    pill: "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
  },
  {
    value: "crafting",
    label: "Đang móc & gói",
    pill: "bg-white/40 text-[#5C164E] border-[#D8C2DF]",
  },
  {
    value: "shipping",
    label: "Đang giao hàng",
    pill: "bg-[#E0F2FE] text-[#075985] border-[#7DD3FC]",
  },
  {
    value: "completed",
    label: "Hoàn thành",
    pill: "bg-[#DCFCE7] text-[#166534] border-[#86EFAC]",
  },
  {
    value: "cancelled",
    label: "Đã hủy",
    pill: "bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]",
  },
];

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { showToast } = useStore();

  const [activeTab, setActiveTab] = useState<"orders" | "catalog">("orders");
  const [orders, setOrders] = useState<ServerOrder[]>([]);
  const ordersRef = useRef<ServerOrder[]>([]);
  const [hasMoreOrders, setHasMoreOrders] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [fetching, setFetching] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [savingCode, setSavingCode] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [catalogSearch, setCatalogSearch] = useState("");
  const [supplierFilter, setSupplierFilter] = useState<string>("all");

  const loadAdminOrders = useCallback(async (append = false) => {
    if (!user || user.role !== "admin") return;
    setFetching(true);
    try {
      const offset = append ? ordersRef.current.length : 0;
      const res = await fetch(`/api/orders?limit=100&offset=${offset}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const list: ServerOrder[] = Array.isArray(data.orders)
          ? data.orders
          : [];
        const nextOrders = append ? [...ordersRef.current, ...list] : list;
        ordersRef.current = nextOrders;
        setOrders(nextOrders);
        setHasMoreOrders(Boolean(data.hasMore));
        setStats(data.stats || null);
        setNoteDrafts((prev) => {
          const next = { ...prev };
          for (const o of list) {
            if (next[o.orderCode] === undefined) {
              next[o.orderCode] = o.adminNote || "";
            }
          }
          return next;
        });
      }
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && user?.role === "admin") {
      loadAdminOrders();
    }
  }, [loading, user, loadAdminOrders]);

  const handleUpdateOrder = async (
    orderCode: string,
    payload: {
      status?: OrderStatus;
      adminNote?: string;
      paymentStatus?: PaymentStatus;
    }
  ) => {
    setSavingCode(orderCode);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderCode)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || "Không thể cập nhật đơn hàng.");
      } else {
        showToast(`Đã cập nhật đơn #${orderCode}`);
        await loadAdminOrders();
      }
    } finally {
      setSavingCode(null);
    }
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const filteredProducts = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return PRODUCTS.filter((p) => {
      if (supplierFilter !== "all" && p.supplier !== supplierFilter) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.code.toLowerCase().includes(q) ||
        p.supplier.toLowerCase().includes(q)
      );
    }).slice(0, 50);
  }, [catalogSearch, supplierFilter]);

  const handleLogout = async () => {
    await logout();
    showToast("Đã đăng xuất phiên Quản trị");
    router.push("/dang-nhap");
  };

  if (loading) {
    return (
      <div className="mx-auto max-w-[1200px] px-4 pt-[110px] pb-20 text-center text-sm text-[#6E3963]">
        Đang kiểm tra quyền truy cập Quản trị viên...
      </div>
    );
  }

  // RBAC Guard 1: Guest -> must sign in as Admin
  if (!user) {
    return (
      <div className="mx-auto max-w-[560px] px-4 pt-[110px] pb-16 text-center">
        <div className="glass-card p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#5C164E] text-[#F6D58E]">
            <Lock className="h-7 w-7" />
          </div>
          <h1 className="font-display mt-4 text-3xl font-bold italic text-[#5C164E]">
            Khu Vực Quản Trị DecoreX
          </h1>
          <p className="mt-2 text-sm text-[#5C164E]">
            Bạn cần đăng nhập bằng tài khoản <strong>Admin</strong> để truy cập
            bảng điều khiển đơn hàng và đối soát xưởng.
          </p>
          <Link
            href="/dang-nhap?next=/admin"
            className="mt-6 inline-flex items-center gap-2 rounded-[5px] bg-[#5C164E] px-7 py-3 text-sm font-semibold text-[#FBF6F0] hover:bg-[#440F3A]"
          >
            <ShieldCheck className="h-4 w-4 text-[#DFAA3B]" />
            <span>Đăng nhập tài khoản Admin</span>
          </Link>
        </div>
      </div>
    );
  }

  // RBAC Guard 2: Customer logged in -> explicit 403 Forbidden screen
  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-[600px] px-4 pt-[110px] pb-16 text-center">
        <div className="glass-card border-[#FCA5A5] p-8 shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#FEE2E2] text-[#991B1B]">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <p className="mt-4 text-xs font-bold uppercase tracking-[0.2em] text-[#991B1B]">
            403 — Không có quyền truy cập
          </p>
          <h1 className="font-display mt-1 text-3xl font-bold text-[#5C164E]">
            Trang này chỉ dành cho Admin
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#5C164E]">
            Bạn đang đăng nhập bằng tài khoản <strong>Khách hàng</strong> (
            <code>{user.email}</code>). Tài khoản Khách hàng chỉ được phép đặt
            hàng và xem đơn của chính mình tại <strong>/tai-khoan</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href="/tai-khoan"
              className="rounded-[5px] bg-[#5C164E] px-6 py-2.5 text-xs font-semibold text-[#FBF6F0] hover:bg-[#440F3A]"
            >
              Về trang đơn hàng của tôi
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="rounded-[5px] border border-[#5C164E] px-6 py-2.5 text-xs font-semibold text-[#5C164E] hover:bg-white/40"
            >
              Đổi sang tài khoản Admin
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1280px] px-4 pt-[92px] pb-12 sm:px-6 lg:px-8">
      {/* Top Admin Glass Header Bar */}
      <div className="glass-card flex flex-wrap items-center justify-between gap-4 p-6 text-[#5C164E]">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#5C164E] px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-[#F6D58E]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Admin — Vận hành DecoreX
          </span>
          <h1 className="font-display mt-2 text-3xl font-bold italic text-[#5C164E] sm:text-4xl">
            Quản Lý Đơn Hàng &amp; Kho 3 Xưởng
          </h1>
          <p className="mt-1 text-xs text-[#5C164E]/80">
            Đăng nhập bởi <strong>{user.name}</strong> ({user.email}) • Đồng bộ{" "}
            {PRODUCTS.length} sản phẩm &amp;{" "}
            {TOTAL_VARIANTS.toLocaleString("vi-VN")} phân loại
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => loadAdminOrders()}
            disabled={fetching}
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/70 bg-white/40 px-4 py-2 text-xs font-semibold text-[#5C164E] hover:bg-white/65"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${fetching ? "animate-spin" : ""}`}
            />
            <span>Tải lại đơn mới</span>
          </button>
          <button
            type="button"
            onClick={handleLogout}
            className="btn-plum-solid inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Đăng xuất</span>
          </button>
        </div>
      </div>

      {/* KPI Metrics Row */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-6">
        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E3963]">
            <span>Tổng đơn hàng</span>
            <ClipboardList className="h-4 w-4 text-[#5C164E]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#5C164E]">
            {stats?.totalOrders ?? orders.length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">
            {stats?.customerCount ?? 1} tài khoản khách hàng
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E3963]">
            <span>Đơn chờ xác nhận</span>
            <Clock className="h-4 w-4 text-[#DFAA3B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#92400E]">
            {stats?.pendingCount ?? 0}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">
            Cần duyệt &amp; báo xưởng móc
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E3963]">
            <span>Doanh thu đơn hợp lệ</span>
            <TrendingUp className="h-4 w-4 text-[#6F8267]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#5C164E]">
            {formatVND(stats?.totalRevenue ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">
            Không tính đơn đã hủy
          </p>
        </div>

        <div className="rounded-2xl border border-white/55 bg-white/40/70 p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#5C164E]">
            <span>Hoa hồng DecoreX (25%)</span>
            <CheckCircle2 className="h-4 w-4 text-[#5C164E]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#5C164E]">
            {formatVND(stats?.totalCommission25 ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">
            Trả xưởng 75%: {formatVND(stats?.totalSupplierPayout75 ?? 0)}
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E3963]">
            <span>Trình duyệt ghé thăm</span>
            <Eye className="h-4 w-4 text-[#5C164E]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#5C164E]">
            {(stats?.uniqueVisitors ?? 0).toLocaleString("vi-VN")}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">Ước tính theo trình duyệt</p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E3963]">
            <span>Lượt xem trang</span>
            <MousePointerClick className="h-4 w-4 text-[#DFAA3B]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#5C164E]">
            {(stats?.pageViews ?? 0).toLocaleString("vi-VN")}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">Tính trên các lần mở trang</p>
        </div>
      </div>

      {/* Main Underline Tabs */}
      <div className="mt-8 border-b border-white/55">
        <div
          role="tablist"
          aria-label="Khu vực quản trị"
          className="flex items-center gap-6"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "orders"}
            onClick={() => setActiveTab("orders")}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors ${
              activeTab === "orders"
                ? "border-[#5C164E] text-[#5C164E]"
                : "border-transparent text-[#6E3963] hover:text-[#5C164E]"
            }`}
          >
            <Package className="h-4 w-4" />
            <span>Đơn hàng khách đặt ({orders.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "catalog"}
            onClick={() => setActiveTab("catalog")}
            className={`inline-flex items-center gap-2 border-b-2 pb-3 text-sm font-semibold transition-colors ${
              activeTab === "catalog"
                ? "border-[#5C164E] text-[#5C164E]"
                : "border-transparent text-[#6E3963] hover:text-[#5C164E]"
            }`}
          >
            <Store className="h-4 w-4" />
            <span>Kho {PRODUCTS.length} sản phẩm &amp; 3 xưởng</span>
          </button>
        </div>
      </div>

      {activeTab === "orders" ? (
        <section className="mt-6 space-y-4">
          {/* Status Filter Chips */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setStatusFilter("all")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                statusFilter === "all"
                  ? "bg-[#5C164E] text-[#FBF6F0]"
                  : "border border-white/55 bg-white/35 text-[#5C164E] hover:border-[#5C164E]"
              }`}
            >
              Tất cả ({stats?.totalOrders ?? orders.length})
            </button>
            {STATUS_OPTIONS.map((opt) => {
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => setStatusFilter(opt.value)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    statusFilter === opt.value
                      ? "bg-[#5C164E] text-[#FBF6F0]"
                      : "border border-white/55 bg-white/35 text-[#5C164E] hover:border-[#5C164E]"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          {/* Responsive Semantic Orders Table (modern-web-guidance: responsive-table) */}
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="admin-orders-caption"
            className="admin-table-wrapper"
          >
            <table
              className="admin-table"
              style={
                {
                  "--col-2": '"Khách hàng & Giao nhận"',
                  "--col-3": '"Sản phẩm đặt"',
                  "--col-4": '"Tổng & Hoa hồng 25%"',
                  "--col-5": '"Trạng thái đơn"',
                  "--col-6": '"Ghi chú gửi khách"',
                } as React.CSSProperties
              }
            >
              <caption id="admin-orders-caption" className="visually-hidden">
                Danh sách đơn hàng DecoreX để quản trị viên xác nhận và cập nhật
                trạng thái
              </caption>
              <thead>
                <tr>
                  <th scope="col">Mã đơn</th>
                  <th scope="col">Khách hàng &amp; Giao nhận</th>
                  <th scope="col">Sản phẩm đặt</th>
                  <th scope="col">Tổng &amp; Hoa hồng 25%</th>
                  <th scope="col">Trạng thái</th>
                  <th scope="col">Ghi chú gửi khách</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.length === 0 ? (
                  <tr>
                    <td
                      colSpan={6}
                      className="py-10 text-center text-sm text-[#6E3963]"
                    >
                      Chưa có đơn hàng nào ở trạng thái này.
                    </td>
                  </tr>
                ) : (
                  filteredOrders.map((order) => {
                    const statusObj =
                      STATUS_OPTIONS.find((s) => s.value === order.status) ||
                      STATUS_OPTIONS[0];
                    return (
                      <tr key={order.orderCode}>
                        <th scope="row">
                          <span className="font-mono text-sm">
                            #{order.orderCode}
                          </span>
                          <span className="mt-1 block text-[11px] font-normal text-[#6E3963]">
                            {new Date(order.createdAt).toLocaleString("vi-VN")}
                          </span>
                        </th>
                        <td>
                          <p className="font-semibold text-[#5C164E]">
                            {order.customerName}
                          </p>
                          <p className="text-xs">{order.phone}</p>
                          <p className="text-[11px] text-[#6E3963]">
                            {order.userEmail}
                          </p>
                          <p className="mt-1 max-w-[230px] text-[11px]">
                            {order.address}
                          </p>
                        </td>
                        <td>
                          <ul className="space-y-1.5">
                            {order.items.map((it) => (
                              <li key={it.key} className="text-xs">
                                <span className="font-semibold text-[#5C164E]">
                                  {it.quantity}× {it.name}
                                </span>
                                <span className="block text-[11px] text-[#6E3963]">
                                  {it.colorName} • {it.supplier}
                                </span>
                                {it.cardMessage && (
                                  <span className="block italic text-[#5C164E]">
                                    Thiệp: &ldquo;{it.cardMessage}&rdquo;
                                  </span>
                                )}
                              </li>
                            ))}
                          </ul>
                        </td>
                        <td>
                          <p className="font-bold text-[#5C164E]">
                            {formatVND(order.total)}
                          </p>
                          <p className="text-[11px] text-[#5C164E]">
                            {order.paymentMethod}
                          </p>
                          {order.paymentDueNow > 0 && (
                            <p className="mt-1 text-[11px]">
                              Cần chuyển: {formatVND(order.paymentDueNow)}
                            </p>
                          )}
                          {order.paymentDueOnDelivery > 0 && (
                            <p className="text-[11px]">
                              Còn khi giao: {formatVND(order.paymentDueOnDelivery)}
                            </p>
                          )}
                          <p className="mt-1 text-[10px] font-semibold text-[#92400E]">
                            {order.paymentStatus === "paid"
                              ? "Đã xác nhận thanh toán"
                              : order.paymentStatus === "awaiting_deposit"
                                ? "Đang chờ xác nhận tiền cọc"
                                : order.paymentStatus === "awaiting_transfer"
                                  ? "Đang chờ xác nhận chuyển khoản"
                                  : "Thu tiền mặt khi giao"}
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-[#6F8267]">
                            HH 25%: {formatVND(order.platformCommission25)}
                          </p>
                        </td>
                        <td>
                          <span
                            className={`mb-2 inline-block rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold ${statusObj.pill}`}
                          >
                            {statusObj.label}
                          </span>
                          <label className="visually-hidden" htmlFor={`st-${order.orderCode}`}>
                            Đổi trạng thái đơn {order.orderCode}
                          </label>
                          <select
                            id={`st-${order.orderCode}`}
                            value={order.status}
                            disabled={savingCode === order.orderCode}
                            onChange={(e) =>
                              handleUpdateOrder(order.orderCode, {
                                status: e.target.value as OrderStatus,
                              })
                            }
                            className="block w-full min-w-[148px] rounded-lg border border-[#D6C4B8] bg-white/35 px-2.5 py-1.5 text-xs font-semibold text-[#5C164E] focus:border-[#5C164E] focus:outline-none"
                          >
                            {STATUS_OPTIONS.map((opt) => (
                              <option key={opt.value} value={opt.value}>
                                {opt.label}
                              </option>
                            ))}
                          </select>
                          <label className="mt-2 block">
                            <span className="visually-hidden">Xác nhận thanh toán đơn {order.orderCode}</span>
                            <select
                              aria-label={`Trạng thái thanh toán đơn ${order.orderCode}`}
                              value={order.paymentStatus}
                              disabled={savingCode === order.orderCode}
                              onChange={(e) =>
                                handleUpdateOrder(order.orderCode, {
                                  paymentStatus: e.target.value as PaymentStatus,
                                })
                              }
                              className="block w-full min-w-[148px] rounded-lg border border-[#D6C4B8] bg-white/35 px-2.5 py-1.5 text-xs font-semibold text-[#5C164E] focus:border-[#5C164E] focus:outline-none"
                            >
                              <option value="awaiting_deposit">Chờ xác nhận tiền cọc</option>
                              <option value="awaiting_transfer">Chờ xác nhận chuyển khoản</option>
                              <option value="cod_due">Thu tiền khi giao</option>
                              <option value="paid">Đã xác nhận thanh toán</option>
                            </select>
                          </label>
                        </td>
                        <td>
                          <div className="flex min-w-[190px] flex-col gap-1.5">
                            <input
                              type="text"
                              value={noteDrafts[order.orderCode] ?? ""}
                              onChange={(e) =>
                                setNoteDrafts((prev) => ({
                                  ...prev,
                                  [order.orderCode]: e.target.value,
                                }))
                              }
                              placeholder="VD: Đã gửi ảnh bó hoa qua Zalo"
                              className="rounded-lg border border-white/55 bg-white/35 px-2.5 py-1.5 text-xs text-[#5C164E] focus:border-[#5C164E] focus:outline-none"
                            />
                            <button
                              type="button"
                              disabled={savingCode === order.orderCode}
                              onClick={() =>
                                handleUpdateOrder(order.orderCode, {
                                  adminNote: noteDrafts[order.orderCode] ?? "",
                                })
                              }
                              className="self-start rounded-[5px] bg-[#5C164E] px-3 py-1 text-[11px] font-semibold text-[#FBF6F0] hover:bg-[#440F3A] disabled:opacity-50"
                            >
                              Lưu ghi chú
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E3963]">
            <p>
              Đang hiển thị {orders.length.toLocaleString("vi-VN")} /{" "}
              {(stats?.totalOrders ?? orders.length).toLocaleString("vi-VN")} đơn.
            </p>
            {hasMoreOrders && (
              <button
                type="button"
                onClick={() => loadAdminOrders(true)}
                disabled={fetching}
                className="rounded-xl border border-white/70 bg-white/50 px-4 py-2 font-semibold text-[#5C164E] hover:bg-white/80 disabled:opacity-50"
              >
                {fetching ? "Đang tải..." : "Tải thêm 100 đơn"}
              </button>
            )}
          </div>
        </section>
      ) : (
        <section className="mt-6 space-y-5">
          {/* 3 Supplier Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {SUPPLIERS.map((sup) => {
              const supProds = PRODUCTS.filter((p) => p.supplier === sup);
              const supVariants = supProds.reduce(
                (s, p) => s + p.variants.length,
                0
              );
              const withImg = supProds.filter((p) => p.hasRealImage).length;
              return (
                <button
                  key={sup}
                  type="button"
                  onClick={() =>
                    setSupplierFilter((curr) => (curr === sup ? "all" : sup))
                  }
                  className={`rounded-2xl border p-4 text-left transition-colors ${
                    supplierFilter === sup
                      ? "border-[#5C164E] bg-white/40"
                      : "border-white/55 bg-white/35 hover:border-[#C9B3BF]"
                  }`}
                >
                  <p className="font-display text-2xl font-bold text-[#5C164E]">
                    {sup}
                  </p>
                  <p className="mt-1 text-xs text-[#5C164E]">
                    <strong>{supProds.length}</strong> sản phẩm •{" "}
                    <strong>{supVariants.toLocaleString("vi-VN")}</strong> phân
                    loại
                  </p>
                  <p className="mt-0.5 text-[11px] text-[#6E3963]">
                    {withImg}/{supProds.length} SP có ảnh thật
                  </p>
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[240px]">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#6E3963]" />
              <input
                type="search"
                value={catalogSearch}
                onChange={(e) => setCatalogSearch(e.target.value)}
                placeholder="Tìm mã sản phẩm (DX-LND-001, SP-...) hoặc tên hoa..."
                className="form-control pl-9"
              />
            </div>
            {supplierFilter !== "all" && (
              <button
                type="button"
                onClick={() => setSupplierFilter("all")}
                className="rounded-[5px] border border-[#5C164E] px-3.5 py-2 text-xs font-semibold text-[#5C164E]"
              >
                Bỏ lọc: {supplierFilter}
              </button>
            )}
          </div>

          <div
            tabIndex={0}
            role="region"
            aria-labelledby="admin-catalog-caption"
            className="admin-table-wrapper"
          >
            <table
              className="admin-table"
              style={
                {
                  "--col-2": '"Tên sản phẩm"',
                  "--col-3": '"Xưởng đối tác"',
                  "--col-4": '"Giá bán"',
                  "--col-5": '"Phân loại & Tồn"',
                } as React.CSSProperties
              }
            >
              <caption id="admin-catalog-caption" className="visually-hidden">
                Danh mục sản phẩm DecoreX đồng bộ từ 3 xưởng đối tác
              </caption>
              <thead>
                <tr>
                  <th scope="col">Mã SP</th>
                  <th scope="col">Tên sản phẩm</th>
                  <th scope="col">Xưởng đối tác</th>
                  <th scope="col">Giá bán</th>
                  <th scope="col">Phân loại &amp; Tồn</th>
                </tr>
              </thead>
              <tbody>
                {filteredProducts.map((p) => (
                  <tr key={p.id}>
                    <th scope="row" className="font-mono text-xs">
                      {p.code}
                    </th>
                    <td>
                      <Link
                        href={`/san-pham/${p.slug}`}
                        className="font-semibold text-[#5C164E] hover:underline"
                      >
                        {p.name}
                      </Link>
                    </td>
                    <td>{p.supplier}</td>
                    <td className="font-semibold text-[#5C164E]">
                      {formatVND(p.price)}
                      {p.maxPrice > p.price
                        ? ` – ${formatVND(p.maxPrice)}`
                        : ""}
                    </td>
                    <td>
                      {p.variants.length} mẫu • Tồn {p.totalStock}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-[#6E3963]">
            Đang hiển thị tối đa 50 mẫu đầu khớp bộ lọc (Tổng danh mục:{" "}
            {PRODUCTS.length} sản phẩm / {TOTAL_VARIANTS.toLocaleString("vi-VN")}{" "}
            phân loại).
          </p>
        </section>
      )}
    </div>
  );
}
