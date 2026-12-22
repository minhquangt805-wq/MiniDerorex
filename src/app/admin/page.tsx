"use client";

import { VariantPhoto } from "@/components/VariantPhoto";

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
import { PRODUCTS, SUPPLIERS, formatVND, productStockLabel } from "@/data/catalog";
import { mergeCatalog } from "@/lib/catalogUpdates";
import { hasValidProductImage } from "@/lib/productImages";
import { normalizeProductSearch } from "@/lib/productSearch";
import type { OrderStatus, ServerOrder } from "@/lib/serverStore";

interface AdminStats {
  totalOrders: number;
  pendingCount: number;
  customerCount: number;
  totalRevenue: number;
  totalPaid: number;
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

const PAYMENT_STATUS_LABELS = {
  awaiting_deposit: "Chờ nhận cọc",
  awaiting_transfer: "Chờ nhận chuyển khoản",
  cod_due: "Thu tiền khi giao",
  partially_paid: "Đã nhận một phần",
  paid: "Đã thanh toán đủ",
} as const;

const CATALOG_PAGE_SIZE = 50;

function isTestOrder(order: ServerOrder) {
  const searchable = `${order.customerName} ${order.address} ${order.adminNote}`
    .normalize("NFKC")
    .toLocaleUpperCase("vi-VN");
  return ["ĐƠN KIỂM TRA TEST", "TEST HỆ THỐNG", "ĐỊA CHỈ KIỂM THỬ", "KHÔNG GIAO HÀNG"]
    .some((marker) => searchable.includes(marker));
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { showToast } = useStore();

  const [activeTab, setActiveTab] = useState<"orders" | "catalog">("orders");
  const [orders, setOrders] = useState<ServerOrder[]>([]);
  const ordersRef = useRef<ServerOrder[]>([]);
  const ordersOffset = useRef(0);
  const [hasMoreOrders, setHasMoreOrders] = useState(false);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [fetching, setFetching] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const fetchingRef = useRef(false);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [savingCode, setSavingCode] = useState<string | null>(null);
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});
  const [amountPaidDrafts, setAmountPaidDrafts] = useState<Record<string, string>>({});
  const [catalogSearch, setCatalogSearch] = useState("");
  const [supplierFilter, setSupplierFilter] = useState<string>("all");
  const [catalog, setCatalog] = useState(PRODUCTS);
  const [catalogPage, setCatalogPage] = useState(1);
  const [catalogFetching, setCatalogFetching] = useState(false);
  const [catalogError, setCatalogError] = useState("");

  const loadAdminOrders = useCallback(async (append = false) => {
    if (!user || user.role !== "admin") return;
    if (fetchingRef.current) return;
    fetchingRef.current = true;
    setFetching(true);
    try {
      const offset = append ? ordersOffset.current : 0;
      const res = await fetch(`/api/orders?limit=100&offset=${offset}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const list: ServerOrder[] = Array.isArray(data.orders)
          ? data.orders
          : [];
        const nextOrders = append
          ? [...new Map([...ordersRef.current, ...list].map((order) => [order.orderCode, order])).values()]
          : list;
        ordersRef.current = nextOrders;
        ordersOffset.current = offset + list.length;
        setOrders(nextOrders);
        setOrdersError("");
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
      } else {
        setOrdersError("Chưa tải được danh sách đơn mới nhất. Hãy thử lại.");
      }
    } catch {
      setOrdersError("Mất kết nối khi tải đơn hàng. Hãy thử lại.");
    } finally {
      fetchingRef.current = false;
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (!loading && user?.role === "admin") {
      loadAdminOrders();
    }
  }, [loading, user, loadAdminOrders]);

  useEffect(() => {
    if (loading || user?.role !== "admin" || activeTab !== "orders") return;
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible" && ordersOffset.current <= 100) void loadAdminOrders();
    };
    const timer = window.setInterval(refreshWhenVisible, 12_000);
    window.addEventListener("focus", refreshWhenVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, [activeTab, loading, user, loadAdminOrders]);

  const loadCatalog = useCallback(async (signal?: AbortSignal) => {
    setCatalogFetching(true);
    try {
      const response = await fetch("/api/catalog", { cache: "no-store", signal });
      if (!response.ok) throw new Error("catalog unavailable");
      const data = await response.json();
      if (signal?.aborted) return;
      setCatalog(mergeCatalog(PRODUCTS, data));
      setCatalogError("");
    } catch {
      if (!signal?.aborted) setCatalogError("Chưa tải được tồn kho mới nhất. Đang hiển thị danh mục đã lưu.");
    } finally {
      if (!signal?.aborted) setCatalogFetching(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab !== "catalog" || user?.role !== "admin") return;
    const controller = new AbortController();
    void loadCatalog(controller.signal);
    return () => controller.abort();
  }, [activeTab, loadCatalog, user?.role]);

  useEffect(() => setCatalogPage(1), [catalogSearch, supplierFilter]);

  const handleUpdateOrder = async (
    orderCode: string,
    payload: {
      adminNote?: string;
      amountPaid?: number;
    }
  ) => {
    if (savingCode) return;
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
        const updated: ServerOrder = data.order;
        ordersRef.current = ordersRef.current.map((order) => order.orderCode === orderCode ? updated : order);
        setOrders(ordersRef.current);
        if (ordersOffset.current <= 100) await loadAdminOrders();
      }
    } catch {
      showToast("Chưa xác nhận được thay đổi. Hãy tải lại đơn rồi thử lại.");
    } finally {
      setSavingCode(null);
    }
  };

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const filteredProducts = useMemo(() => {
    const q = normalizeProductSearch(catalogSearch.trim());
    return catalog.filter((p) => {
      if (supplierFilter !== "all" && p.supplier !== supplierFilter) {
        return false;
      }
      if (!q) return true;
      return (
        normalizeProductSearch(`${p.name} ${p.code} ${p.supplier}`).includes(q)
      );
    });
  }, [catalog, catalogSearch, supplierFilter]);
  const catalogPages = Math.max(1, Math.ceil(filteredProducts.length / CATALOG_PAGE_SIZE));
  const currentCatalogPage = Math.min(catalogPage, catalogPages);
  const catalogStart = (currentCatalogPage - 1) * CATALOG_PAGE_SIZE;
  const catalogEnd = Math.min(catalogStart + CATALOG_PAGE_SIZE, filteredProducts.length);
  const catalogVisibleCount = catalog.filter(hasValidProductImage).length;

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
            Bạn đang đăng nhập bằng tài khoản <strong>{user.role === "supplier" ? "Nhà cung cấp" : "Khách hàng"}</strong> (
            <code>{user.email}</code>). Khách hàng xem đơn của mình tại <strong>/tai-khoan</strong>; nhà cung cấp vào khu riêng tại <strong>/nha-cung-cap</strong>.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link
              href={user.role === "supplier" ? "/nha-cung-cap" : "/tai-khoan"}
              className="rounded-[5px] bg-[#5C164E] px-6 py-2.5 text-xs font-semibold text-[#FBF6F0] hover:bg-[#440F3A]"
            >
              {user.role === "supplier" ? "Về khu nhà cung cấp" : "Về trang đơn hàng của tôi"}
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
            Đăng nhập bởi <strong>{user.name}</strong> ({user.email})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            href="/admin/nha-cung-cap"
            className="inline-flex items-center gap-1.5 rounded-xl border border-white/70 bg-white/40 px-4 py-2 text-xs font-semibold text-[#5C164E] hover:bg-white/65"
          >
            <Store className="h-3.5 w-3.5" />
            <span>Tài khoản nhà cung cấp</span>
          </Link>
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
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-3 xl:grid-cols-4">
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
            <span>Giá trị đơn chưa hủy</span>
            <TrendingUp className="h-4 w-4 text-[#6F8267]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#5C164E]">
            {formatVND(stats?.totalRevenue ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">
            Không gồm đơn TEST hoặc đã hủy
          </p>
        </div>

        <div className="glass-card p-5">
          <div className="flex items-center justify-between text-xs font-medium text-[#6E3963]">
            <span>Tiền đã ghi nhận</span>
            <CheckCircle2 className="h-4 w-4 text-[#6F8267]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[#5C164E]">
            {formatVND(stats?.totalPaid ?? 0)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5C164E]">
            Đã chuyển khoản hoặc đã thu COD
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
            <span>Kho sản phẩm</span>
          </button>
        </div>
      </div>

      {activeTab === "orders" ? (
        <section className="mt-6 space-y-4">
          {ordersError && <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">{ordersError}</p>}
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
                  "--col-5": '"Trạng thái tự động"',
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
                  <th scope="col">Trạng thái tự động</th>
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
                    const cancelled = order.status === "cancelled";
                    const recordedPayment = order.amountPaid > 0 ||
                      order.paymentStatus === "paid" || order.paymentStatus === "partially_paid";
                    const statusObj =
                      STATUS_OPTIONS.find((s) => s.value === order.status) ||
                      STATUS_OPTIONS[0];
                    const paymentPill = order.paymentStatus === "paid"
                      ? "border-emerald-200 bg-emerald-50 text-emerald-800"
                      : order.paymentStatus === "partially_paid"
                        ? "border-amber-200 bg-amber-50 text-amber-900"
                        : order.paymentStatus === "cod_due"
                          ? "border-slate-200 bg-slate-50 text-slate-700"
                          : "border-[#E9C8D9] bg-white/55 text-[#7A315E]";
                    return (
                      <tr key={order.orderCode}>
                        <th scope="row">
                          <span className="font-mono text-sm">
                            #{order.orderCode}
                          </span>
                          <span className="mt-1 block text-[11px] font-normal text-[#6E3963]">
                            {new Date(order.createdAt).toLocaleString("vi-VN")}
                          </span>
                          {isTestOrder(order) && (
                            <span className="mt-1 inline-flex rounded-full border border-amber-300 bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                              TEST • KHÔNG GIAO
                            </span>
                          )}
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
                                {it.image && <VariantPhoto focus={it.imageFocus} src={it.image} alt="" loading="lazy" className="block h-14 w-14 rounded-lg object-contain" />}
                                <span className="font-semibold text-[#5C164E]">
                                  {it.quantity}× {it.name}
                                </span>
                                <span className="block text-[11px] text-[#6E3963]">
                                  {[it.colorName, it.variantId, it.packagingLabel, it.supplier].filter(Boolean).join(" · ")}
                                  {it.imageIsReference && <strong className="block">Ảnh minh họa chung</strong>}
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
                          {!cancelled && order.paymentDueNow > 0 && (
                            <p className="mt-1 text-[11px]">
                              Yêu cầu chuyển trước: {formatVND(order.paymentDueNow)}
                            </p>
                          )}
                          {!cancelled && order.paymentDueOnDelivery > 0 && (
                            <p className="text-[11px]">
                              Dự kiến thu khi giao: {formatVND(order.paymentDueOnDelivery)}
                            </p>
                          )}
                          <p className="mt-1 text-[10px] font-semibold text-[#92400E]">
                            {cancelled
                              ? recordedPayment
                                ? `Đã ghi nhận ${formatVND(order.amountPaid)} trước khi đối soát`
                                : "Không còn khoản cần thu"
                              : order.paymentStatus === "paid"
                              ? "Đã nhận đủ tiền"
                              : order.paymentStatus === "partially_paid"
                                ? order.depositRequired && order.amountPaid >= order.depositAmount
                                  ? `Đã nhận đủ cọc • còn ${formatVND(order.total - order.amountPaid)}`
                                  : `Đã nhận ${formatVND(order.amountPaid)} • còn ${formatVND(order.total - order.amountPaid)}`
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
                          {!cancelled && (
                            <span className={`mb-1 inline-block rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${paymentPill}`}>
                              {PAYMENT_STATUS_LABELS[order.paymentStatus]}
                            </span>
                          )}
                          {cancelled ? (
                            recordedPayment && <p className="mt-2 max-w-[190px] text-xs font-semibold text-amber-900">
                              Cần đối soát khoản đã nhận và xác minh hoàn tiền.
                            </p>
                          ) : /tiền mặt|\bCOD\b/i.test(order.paymentMethod) ? (
                            <div className="mt-2 min-w-[170px] space-y-1.5">
                              <label className="block text-[10px] font-semibold text-[#5C164E]" htmlFor={`paid-${order.orderCode}`}>
                                Tiền COD đã thu
                              </label>
                              <input
                                id={`paid-${order.orderCode}`}
                                type="number"
                                inputMode="numeric"
                                min={0}
                                max={order.total}
                                step={1}
                                value={amountPaidDrafts[order.orderCode] ?? String(order.amountPaid || 0)}
                                disabled={Boolean(savingCode)}
                                onChange={(e) => setAmountPaidDrafts((prev) => ({ ...prev, [order.orderCode]: e.target.value }))}
                                className="block w-full rounded-lg border border-[#D6C4B8] bg-white/50 px-2.5 py-1.5 text-xs text-[#5C164E] focus:border-[#5C164E] focus:outline-none"
                              />
                              <button
                                type="button"
                                disabled={Boolean(savingCode) || amountPaidDrafts[order.orderCode]?.trim() === ""}
                                onClick={() => handleUpdateOrder(order.orderCode, {
                                  amountPaid: Number(amountPaidDrafts[order.orderCode] ?? order.amountPaid ?? 0),
                                })}
                                className="w-full rounded-lg border border-[#B87D5B]/50 bg-white/55 px-2 py-1.5 text-[10px] font-bold text-[#5C164E] hover:bg-white disabled:opacity-50"
                              >
                                {savingCode === order.orderCode ? "Đang lưu…" : "Lưu tiền COD đã thu"}
                              </button>
                            </div>
                          ) : (
                            <p className="mt-2 max-w-[190px] rounded-lg bg-white/35 p-2 text-[9px] leading-4 text-[#6E3963]">
                              Chuyển khoản tự đồng bộ khi webhook ngân hàng nhận đúng nội dung DECOREX + mã đơn.
                            </p>
                          )}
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
              Đang hiển thị {filteredOrders.length.toLocaleString("vi-VN")} đơn khớp bộ lọc
              {" "}trong {orders.length.toLocaleString("vi-VN")} đơn đã tải.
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
          <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-[#5C164E]">
            <p>{catalog.length} sản phẩm trong kho · {catalogVisibleCount} đang hiện · {catalog.length - catalogVisibleCount} thiếu ảnh bìa</p>
            <button type="button" onClick={() => void loadCatalog()} disabled={catalogFetching}
              className="rounded-xl border border-white/70 bg-white/40 px-4 py-2 font-semibold disabled:opacity-50">
              {catalogFetching ? "Đang tải kho…" : "Tải lại kho"}
            </button>
          </div>
          {catalogError && <p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">{catalogError}</p>}
          {/* 3 Supplier Summary Cards */}
          <div className="grid gap-4 sm:grid-cols-3">
            {SUPPLIERS.map((sup) => {
              const supProds = catalog.filter((p) => p.supplier === sup);
              const supVariants = supProds.reduce(
                (s, p) => s + p.variants.length,
                0
              );
              const withImg = supProds.filter(hasValidProductImage).length;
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
                {filteredProducts.slice(catalogStart, catalogEnd).map((p) => (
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
                      {!hasValidProductImage(p) && <p className="text-xs text-[#92400E]">Đang ẩn khỏi danh mục vì thiếu ảnh bìa</p>}
                    </td>
                    <td>{p.supplier}</td>
                    <td className="font-semibold text-[#5C164E]">
                      {formatVND(p.price)}
                      {p.maxPrice > p.price
                        ? ` – ${formatVND(p.maxPrice)}`
                        : ""}
                    </td>
                    <td>
                      {p.variants.length} mẫu • {productStockLabel(p.inStock, p.totalStock)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#6E3963]">
            <p>{filteredProducts.length ? `${catalogStart + 1}–${catalogEnd} / ${filteredProducts.length} sản phẩm` : "Không có sản phẩm khớp."}</p>
            {catalogPages > 1 && <div className="flex items-center gap-3">
              <button type="button" disabled={currentCatalogPage <= 1} onClick={() => setCatalogPage(currentCatalogPage - 1)}
                className="rounded-lg border border-white/70 bg-white/50 px-3 py-2 disabled:opacity-50">Trước</button>
              <span>Trang {currentCatalogPage}/{catalogPages}</span>
              <button type="button" disabled={currentCatalogPage >= catalogPages} onClick={() => setCatalogPage(currentCatalogPage + 1)}
                className="rounded-lg border border-white/70 bg-white/50 px-3 py-2 disabled:opacity-50">Sau</button>
            </div>}
          </div>
        </section>
      )}
    </div>
  );
}
