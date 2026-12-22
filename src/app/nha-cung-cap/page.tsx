"use client";

import { VariantPhoto } from "@/components/VariantPhoto";

import React, { FormEvent, useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowDownToLine,
  Boxes,
  CircleDollarSign,
  ClipboardList,
  MapPin,
  ImagePlus,
  LoaderCircle,
  LogOut,
  PackageCheck,
  Phone,
  Plus,
  RefreshCw,
  Search,
  Store,
  Truck,
} from "lucide-react";
import { CATEGORIES, Product, formatVND, getCategoryById, productStockLabel } from "@/data/catalog";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { SHOP_SUPPLIERS } from "@/lib/shopSuppliers";
import type { SupplierFulfillmentStatus, SupplierOrderView } from "@/lib/serverStore";

type OrderFilter = "all" | "cancelled" | SupplierFulfillmentStatus;

const FULFILLMENT_LABELS: Record<SupplierFulfillmentStatus, string> = {
  pending: "Chờ xác nhận",
  accepted: "Đã nhận đơn",
  preparing: "Đang chuẩn bị",
  shipping: "Đang giao",
  delivered: "Đã giao",
};

const ORDER_FILTERS: Array<{ id: OrderFilter; label: string }> = [
  { id: "all", label: "Tất cả" },
  { id: "pending", label: "Chờ xác nhận" },
  { id: "accepted", label: "Đã nhận" },
  { id: "preparing", label: "Đang chuẩn bị" },
  { id: "shipping", label: "Đang giao" },
  { id: "delivered", label: "Đã giao" },
  { id: "cancelled", label: "Đã hủy" },
];

function toDatetimeLocal(value: string) {
  if (!value) return "";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "";
  return new Date(date.getTime() - date.getTimezoneOffset() * 60_000)
    .toISOString()
    .slice(0, 16);
}

function displayDateTime(value: string) {
  if (!value) return "Chưa cập nhật";
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return "Chưa cập nhật";
  return new Intl.DateTimeFormat("vi-VN", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

interface SalesSummary {
  totalRevenue: number;
  totalOrders: number;
  totalUnits: number;
  products: Array<{ productId: string; name: string; units: number; revenue: number }>;
}

interface DashboardData {
  supplierIds: string[];
  products: Product[];
  sales: SalesSummary;
}

function supplierOrderKey(order: SupplierOrderView) {
  return `${order.orderCode}:${order.fulfillment.supplierId}`;
}

export default function SupplierDashboardPage() {
  const router = useRouter();
  const { user, loading, logout } = useAuth();
  const { showToast } = useStore();
  const [dashboard, setDashboard] = useState<DashboardData | null>(null);
  const [orders, setOrders] = useState<SupplierOrderView[]>([]);
  const [fetching, setFetching] = useState(false);
  const [fetchingOrders, setFetchingOrders] = useState(false);
  const fetchingOrdersRef = useRef(false);
  const [error, setError] = useState("");
  const [ordersError, setOrdersError] = useState("");
  const [savingProduct, setSavingProduct] = useState(false);
  const [updatingProduct, setUpdatingProduct] = useState("");
  const [search, setSearch] = useState("");
  const [orderSearch, setOrderSearch] = useState("");
  const [orderDate, setOrderDate] = useState("");
  const [orderFilter, setOrderFilter] = useState<OrderFilter>("all");
  const [etaDraft, setEtaDraft] = useState<Record<string, string>>({});
  const etaDraftRef = useRef<Record<string, string>>({});
  const etaInputRefs = useRef<Record<string, HTMLInputElement | null>>({});
  const [carrierDraft, setCarrierDraft] = useState<Record<string, string>>({});
  const [trackingDraft, setTrackingDraft] = useState<Record<string, string>>({});
  const [updatingOrder, setUpdatingOrder] = useState("");
  const [formError, setFormError] = useState("");
  const [name, setName] = useState("");
  const [categoryId, setCategoryId] = useState(CATEGORIES[0]?.id || "bouquet");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [productSupplierId, setProductSupplierId] = useState<string>(SHOP_SUPPLIERS[0]);

  const loadDashboard = useCallback(async () => {
    if (user?.role !== "supplier") return;
    setFetching(true);
    setError("");
    try {
      const response = await fetch("/api/supplier", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setError(data.error || "Không thể tải khu nhà cung cấp.");
        return;
      }
      const nextDashboard = data as DashboardData;
      setDashboard(nextDashboard);
      setProductSupplierId((current) =>
        nextDashboard.supplierIds.includes(current)
          ? current
          : nextDashboard.supplierIds[0] || ""
      );
    } catch {
      setError("Mất kết nối tới máy chủ. Vui lòng thử tải lại.");
    } finally {
      setFetching(false);
    }
  }, [user]);

  const loadOrders = useCallback(async () => {
    if (user?.role !== "supplier") return;
    if (fetchingOrdersRef.current) return;
    fetchingOrdersRef.current = true;
    setFetchingOrders(true);
    setOrdersError("");
    try {
      const response = await fetch("/api/supplier/orders", { cache: "no-store" });
      const data = await response.json();
      if (!response.ok) {
        setOrdersError(data.error || "Không thể tải đơn của shop.");
        return;
      }
      const nextOrders = Array.isArray(data.orders) ? data.orders as SupplierOrderView[] : [];
      setOrders(nextOrders);
      setEtaDraft((current) => {
        const next = Object.fromEntries(nextOrders.map((order) => [
          supplierOrderKey(order),
          current[supplierOrderKey(order)] ?? toDatetimeLocal(order.fulfillment.estimatedDeliveryAt),
        ]));
        etaDraftRef.current = next;
        return next;
      });
      setCarrierDraft((current) => Object.fromEntries(nextOrders.map((order) => [
        supplierOrderKey(order),
        current[supplierOrderKey(order)] ?? order.fulfillment.carrier,
      ])));
      setTrackingDraft((current) => Object.fromEntries(nextOrders.map((order) => [
        supplierOrderKey(order),
        current[supplierOrderKey(order)] ?? order.fulfillment.trackingNumber,
      ])));
    } catch {
      setOrdersError("Mất kết nối khi tải đơn của shop. Vui lòng thử lại.");
    } finally {
      fetchingOrdersRef.current = false;
      setFetchingOrders(false);
    }
  }, [user]);

  useEffect(() => {
    void loadDashboard();
    void loadOrders();
  }, [loadDashboard, loadOrders]);

  useEffect(() => {
    if (loading || user?.role !== "supplier") return;
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") void loadOrders();
    };
    const timer = window.setInterval(refreshWhenVisible, 12_000);
    window.addEventListener("focus", refreshWhenVisible);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshWhenVisible);
    };
  }, [loading, user, loadOrders]);

  const productSales = useMemo(
    () => new Map((dashboard?.sales.products || []).map((row) => [row.productId, row])),
    [dashboard?.sales.products]
  );
  const filteredProducts = useMemo(() => {
    const query = search.trim().toLocaleLowerCase("vi-VN");
    if (!query) return dashboard?.products || [];
    return (dashboard?.products || []).filter((product) =>
      product.name.toLocaleLowerCase("vi-VN").includes(query) ||
      product.code.toLocaleLowerCase("vi-VN").includes(query)
    );
  }, [dashboard?.products, search]);

  const filteredOrders = useMemo(() => {
    const query = orderSearch.trim().toLocaleLowerCase("vi-VN");
    return orders.filter((order) => {
      const matchesStatus = orderFilter === "all" || (orderFilter === "cancelled" ? order.orderStatus === "cancelled" : order.orderStatus !== "cancelled" && order.fulfillment.status === orderFilter);
      const matchesQuery = !query || [
        order.orderCode,
        order.customerName,
        order.phone,
        order.address,
      ].some((value) => value.toLocaleLowerCase("vi-VN").includes(query));
      const dateInVietnam = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(order.createdAt));
      return matchesStatus && matchesQuery && (!orderDate || dateInVietnam === orderDate);
    });
  }, [orders, orderFilter, orderSearch, orderDate]);

  const orderDays = useMemo(() => {
    const days = new Map<string, Set<string>>();
    for (const order of orders) {
      const day = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Ho_Chi_Minh", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(order.createdAt));
      if (!days.has(day)) days.set(day, new Set());
      days.get(day)!.add(order.orderCode);
    }
    return [...days.entries()].sort(([a], [b]) => b.localeCompare(a));
  }, [orders]);

  const handleFulfillmentUpdate = async (
    order: SupplierOrderView,
    patch: { status?: SupplierFulfillmentStatus; saveDetails?: boolean }
  ) => {
    const draftKey = supplierOrderKey(order);
    setUpdatingOrder(draftKey);
    try {
      const body: Record<string, string> = { supplierId: order.fulfillment.supplierId };
      if (patch.status) body.status = patch.status;
      if (patch.saveDetails || patch.status === "shipping") {
        const eta = etaInputRefs.current[draftKey]?.value || etaDraftRef.current[draftKey] || etaDraft[draftKey] || "";
        if (patch.status === "shipping" && !eta) {
          showToast("Nhập thời gian dự kiến giao trước khi bàn giao đơn.");
          setUpdatingOrder("");
          return;
        }
        body.estimatedDeliveryAt = eta ? new Date(eta).toISOString() : "";
        body.carrier = carrierDraft[draftKey] || "";
        body.trackingNumber = trackingDraft[draftKey] || "";
      }
      const response = await fetch(`/api/supplier/orders/${encodeURIComponent(order.orderCode)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) {
        showToast(data.error || "Không thể cập nhật đơn hàng.");
        return;
      }
      if (patch.saveDetails || patch.status === "shipping") {
        const savedEtaDraft = body.estimatedDeliveryAt
          ? toDatetimeLocal(body.estimatedDeliveryAt)
          : "";
        etaDraftRef.current = {
          ...etaDraftRef.current,
          [draftKey]: savedEtaDraft,
        };
        setEtaDraft((current) => ({ ...current, [draftKey]: savedEtaDraft }));
      }
      showToast(patch.status
        ? `Đã cập nhật đơn #${order.orderCode}: ${FULFILLMENT_LABELS[patch.status]}.`
        : "Đã lưu thông tin giao hàng.");
      await loadOrders();
      await loadDashboard();
    } catch {
      showToast("Mất kết nối. Hãy tải lại để kiểm tra trạng thái đơn.");
    } finally {
      setUpdatingOrder("");
    }
  };

  const handleCreateProduct = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSavingProduct(true);
    try {
      const response = await fetch("/api/supplier/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierId: productSupplierId, name, categoryId, price: Number(price), stock: Number(stock), image, description }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error || "Không thể thêm sản phẩm.");
        return;
      }
      setName("");
      setPrice("");
      setStock("1");
      setImage("");
      setDescription("");
      showToast("Đã thêm sản phẩm vào cửa hàng.");
      await loadDashboard();
    } catch {
      setFormError("Mất kết nối tới máy chủ. Vui lòng thử lại.");
    } finally {
      setSavingProduct(false);
    }
  };

  const handleAvailability = async (product: Product) => {
    setUpdatingProduct(product.id);
    try {
      const response = await fetch(`/api/supplier/products/${encodeURIComponent(product.id)}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ inStock: !product.inStock }),
      });
      const data = await response.json();
      if (!response.ok) {
        showToast(data.error || "Không thể cập nhật tồn kho.");
        return;
      }
      setDashboard((current) => current ? {
        ...current,
        products: current.products.map((entry) => entry.id === product.id
          ? { ...entry, inStock: data.inStock }
          : entry),
      } : current);
      showToast(data.inStock ? "Đã bật nhận đặt sản phẩm." : "Đã đánh dấu sản phẩm hết hàng.");
      await loadDashboard();
    } catch {
      showToast("Mất kết nối. Trạng thái kho chưa được đổi.");
    } finally {
      setUpdatingProduct("");
    }
  };

  if (loading) return <div className="mx-auto max-w-4xl px-4 pt-32 text-center">Đang kiểm tra tài khoản...</div>;
  if (!user) return (
    <div className="mx-auto max-w-xl px-4 pt-32 pb-16 text-center">
      <div className="glass-card p-8">
        <Store className="mx-auto h-10 w-10 text-[#5C164E]" />
        <h1 className="font-display mt-4 text-3xl font-bold text-[#5C164E]">Khu nhà cung cấp</h1>
        <p className="mt-2 text-sm text-[#5C164E]/80">Đăng nhập bằng tài khoản shop được Admin cấp.</p>
        <Link href="/dang-nhap?next=/nha-cung-cap" className="btn-plum-solid mt-6 inline-flex px-6 py-3 text-sm font-semibold">Đăng nhập</Link>
      </div>
    </div>
  );
  if (user.role !== "supplier") return (
    <div className="mx-auto max-w-xl px-4 pt-32 pb-16 text-center">
      <div className="glass-card p-8">
        <h1 className="font-display text-3xl font-bold text-[#5C164E]">Trang dành riêng cho nhà cung cấp</h1>
        <p className="mt-3 text-sm text-[#5C164E]/80">Tài khoản hiện tại không có quyền quản lý sản phẩm nhà cung cấp.</p>
        <Link href={user.role === "admin" ? "/admin" : "/tai-khoan"} className="mt-5 inline-flex font-semibold text-[#5C164E] underline">Về khu vực của bạn</Link>
      </div>
    </div>
  );

  const handleLogout = async () => {
    await logout();
    router.push("/dang-nhap");
  };

  const accessibleSupplierIds = dashboard?.supplierIds?.length
    ? dashboard.supplierIds
    : user.supplierIds?.length
      ? user.supplierIds
      : user.supplierId
        ? [user.supplierId]
        : [];

  return (
    <main className="mx-auto max-w-[1320px] px-4 pt-[100px] pb-14 sm:px-6 lg:px-8">
      <header className="glass-card flex flex-wrap items-center justify-between gap-4 p-6 sm:p-8">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-[#5C164E] px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-[#F6D58E]"><Store className="h-3.5 w-3.5" /> Khu nhà cung cấp</span>
          <h1 className="font-display mt-3 text-3xl font-bold italic text-[#5C164E] sm:text-4xl">{accessibleSupplierIds.length > 1 ? "Chủ shop đối tác" : accessibleSupplierIds[0] || "Shop đối tác"}</h1>
          <p className="mt-1 text-sm text-[#5C164E]/80">Xin chào {user.name}. Tài khoản này quản lý các shop được cấp quyền.</p>
          <div className="mt-3 flex flex-wrap gap-2">{accessibleSupplierIds.map((supplier) => <span key={supplier} className="rounded-full border border-white/70 bg-white/45 px-3 py-1 text-[11px] font-semibold text-[#5C164E]">{supplier}</span>)}</div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => { void loadDashboard(); void loadOrders(); }} disabled={fetching || fetchingOrders} className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/40 px-4 py-2.5 text-sm font-semibold text-[#5C164E] hover:bg-white/70 disabled:opacity-50"><RefreshCw className={`h-4 w-4 ${fetching || fetchingOrders ? "animate-spin" : ""}`} /> Tải lại</button>
          <button type="button" onClick={handleLogout} className="inline-flex items-center gap-2 rounded-xl border border-white/70 bg-white/40 px-4 py-2.5 text-sm font-semibold text-[#5C164E] hover:bg-white/70"><LogOut className="h-4 w-4" /> Đăng xuất</button>
        </div>
      </header>

      {error && <div role="alert" className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50/85 p-4 text-sm text-red-800"><span>{error}</span><button type="button" onClick={() => void loadDashboard()} className="font-bold underline">Thử lại</button></div>}

      <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <article className="glass-card p-5"><div className="flex items-center justify-between text-sm font-semibold text-[#5C164E]/80"><span>Giá trị sản phẩm trong đơn</span><CircleDollarSign className="h-5 w-5 text-[#6F8267]" /></div><p className="mt-3 text-2xl font-bold text-[#5C164E]">{formatVND(dashboard?.sales.totalRevenue || 0)}</p><p className="mt-1 text-xs text-[#5C164E]/65">Đơn chưa hủy, chưa trừ các khoản chưa thu</p></article>
        <article className="glass-card p-5"><div className="flex items-center justify-between text-sm font-semibold text-[#5C164E]/80"><span>Đơn có sản phẩm của shop</span><Truck className="h-5 w-5 text-[#5C164E]" /></div><p className="mt-3 text-2xl font-bold text-[#5C164E]">{(dashboard?.sales.totalOrders || 0).toLocaleString("vi-VN")}</p><p className="mt-1 text-xs text-[#5C164E]/65">Đã loại đơn bị hủy</p></article>
        <article className="glass-card p-5"><div className="flex items-center justify-between text-sm font-semibold text-[#5C164E]/80"><span>Sản phẩm đã bán</span><PackageCheck className="h-5 w-5 text-[#DFAA3B]" /></div><p className="mt-3 text-2xl font-bold text-[#5C164E]">{(dashboard?.sales.totalUnits || 0).toLocaleString("vi-VN")}</p><p className="mt-1 text-xs text-[#5C164E]/65">Tổng số lượng từ đơn chưa hủy</p></article>
      </section>

      <section className="glass-card mt-6 p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#5C164E]"><ClipboardList className="h-5 w-5" /><h2 className="text-xl font-bold">Đơn hàng & giao hàng</h2><span className="rounded-full bg-white/60 px-2.5 py-1 text-xs font-semibold">{orders.length}</span></div>
            <p className="mt-1 text-xs leading-5 text-[#5C164E]/70">Chỉ hiện sản phẩm thuộc shop. Cập nhật thời gian dự kiến để khách theo dõi đơn.</p>
          </div>
          <label className="relative w-full sm:w-72"><Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5C164E]/55" /><input value={orderSearch} onChange={(event) => setOrderSearch(event.target.value)} className="liquid-glass-input py-2 pl-9 text-xs" placeholder="Tìm mã đơn, tên, số điện thoại" /></label>
        </div>

        <div className="mt-4 flex flex-wrap items-end gap-3 rounded-xl border border-white/70 bg-white/30 p-3">
          <label className="text-xs font-semibold text-[#5C164E]">Xem đơn theo ngày
            <input type="date" value={orderDate} onChange={(event) => setOrderDate(event.target.value)} className="liquid-glass-input mt-1 block py-2 text-sm" />
          </label>
          {orderDate && <button type="button" onClick={() => setOrderDate("")} className="rounded-lg border border-[#5C164E]/30 px-3 py-2 text-xs font-semibold text-[#5C164E]">Xem tất cả ngày</button>}
          <span className="pb-2 text-xs text-[#5C164E]/75">{new Set(filteredOrders.map((order) => order.orderCode)).size} đơn phù hợp · theo giờ Việt Nam</span>
        </div>
        {orderDays.length > 0 && <details className="mt-3 rounded-xl border border-white/70 bg-white/30 p-3 text-xs text-[#5C164E]"><summary className="cursor-pointer font-bold">Ngày có đơn ({orderDays.length} ngày)</summary><div className="mt-3 flex flex-wrap gap-2">{orderDays.map(([day, codes]) => <button type="button" key={day} onClick={() => setOrderDate(day)} className="rounded-full border border-white/70 bg-white/60 px-3 py-2 font-semibold">{day.split("-").reverse().join("/")} · {codes.size} đơn</button>)}</div></details>}

        <div className="mt-4 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Lọc đơn hàng theo trạng thái">
          {ORDER_FILTERS.map((filter) => {
            const count = filter.id === "all" ? orders.length : orders.filter((order) => filter.id === "cancelled" ? order.orderStatus === "cancelled" : order.orderStatus !== "cancelled" && order.fulfillment.status === filter.id).length;
            return <button key={filter.id} type="button" role="tab" aria-selected={orderFilter === filter.id} onClick={() => setOrderFilter(filter.id)} className={`shrink-0 rounded-full border px-3 py-2 text-xs font-semibold transition ${orderFilter === filter.id ? "border-[#5C164E] bg-[#5C164E] text-white" : "border-white/70 bg-white/45 text-[#5C164E] hover:bg-white/75"}`}>{filter.label} <span className="ml-1 opacity-75">{count}</span></button>;
          })}
          <button type="button" onClick={() => void loadOrders()} disabled={fetchingOrders} className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-white/70 bg-white/40 px-3 py-2 text-xs font-semibold text-[#5C164E] disabled:opacity-50"><RefreshCw className={`h-3.5 w-3.5 ${fetchingOrders ? "animate-spin" : ""}`} /> Làm mới đơn</button>
        </div>

        {ordersError && <div role="alert" className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/85 p-4 text-xs text-amber-950"><span>{ordersError}</span><button type="button" onClick={() => void loadOrders()} className="font-bold underline">Thử lại</button></div>}

        {filteredOrders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-white/65 bg-white/25 p-8 text-center text-sm text-[#5C164E]/70">{fetchingOrders ? "Đang tải đơn hàng..." : ordersError ? "Chưa xem được đơn hàng. Kiểm tra cấu hình dữ liệu rồi tải lại." : orders.length === 0 ? "Chưa có đơn nào chứa sản phẩm của shop." : "Không có đơn nào khớp với bộ lọc này."}</div>
        ) : (
          <div className="mt-4 space-y-4">
            {filteredOrders.map((order) => {
              const draftKey = supplierOrderKey(order);
              const status = order.fulfillment.status;
              const paymentBlocked = status === "pending" && order.prepaymentAmount > 0 && !order.prepaymentConfirmed;
              const nextStatus: Partial<Record<SupplierFulfillmentStatus, SupplierFulfillmentStatus>> = { pending: "accepted", accepted: "preparing", preparing: "shipping", shipping: "delivered" };
              const nextLabel: Partial<Record<SupplierFulfillmentStatus, string>> = { pending: "Xác nhận nhận đơn", accepted: "Bắt đầu chuẩn bị", preparing: "Bàn giao giao hàng", shipping: "Xác nhận đã giao" };
              const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(order.address)}`;
              return (
                <article key={draftKey} className="rounded-2xl border border-white/70 bg-white/30 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/70 pb-3">
                    <div><p className="font-mono text-sm font-bold text-[#5C164E]">#{order.orderCode}</p><p className="mt-1 text-[11px] text-[#5C164E]/65">{order.fulfillment.supplierId} · Đặt lúc {displayDateTime(order.createdAt)}</p></div>
                    <span className={`rounded-full border px-3 py-1 text-[11px] font-bold ${status === "delivered" ? "border-emerald-200 bg-emerald-100 text-emerald-900" : status === "shipping" ? "border-sky-200 bg-sky-100 text-sky-900" : status === "pending" ? "border-amber-200 bg-amber-100 text-amber-950" : "border-[#D8C2DF] bg-[#F2EBF5] text-[#5C164E]"}`}>{order.orderStatus === "cancelled" ? "Đã hủy" : FULFILLMENT_LABELS[status]}</span>
                  </div>

                  <div className="mt-3 grid gap-4 lg:grid-cols-[1fr_1fr]">
                    <div className="space-y-3">
                      <div className="rounded-xl border border-white/70 bg-white/40 p-3 text-xs text-[#5C164E]">
                        <p className="font-bold">{order.customerName}</p>
                        <a className="mt-1 inline-flex items-center gap-1.5 font-semibold underline" href={`tel:${order.phone}`}><Phone className="h-3.5 w-3.5" />{order.phone}</a>
                        <p className="mt-2 flex items-start gap-1.5 leading-5"><MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0" /><span>{order.address}</span></p>
                        <a href={mapsUrl} target="_blank" rel="noreferrer" className="ml-5 mt-1 inline-block text-[11px] font-semibold underline">Mở địa chỉ trên bản đồ</a>
                        {order.customerNote && order.customerNote !== "Sớm nhất có thể" && <p className="mt-2 border-t border-white/70 pt-2 text-[11px]"><strong>Lưu ý giao hàng:</strong> {order.customerNote}</p>}
                        <p className="mt-2 border-t border-white/70 pt-2 text-[11px]"><strong>Thanh toán:</strong> {order.paymentMethod}</p>
                        {order.prepaymentAmount > 0 && <p className="mt-1 text-[11px]">
                          <strong>Đối soát trước khi nhận:</strong> {order.prepaymentConfirmed
                            ? `Đã đủ ${formatVND(order.prepaymentAmount)}`
                            : `Đã ghi nhận ${formatVND(order.prepaymentReceived)} / ${formatVND(order.prepaymentAmount)}; chờ shop xác nhận đủ`}
                        </p>}
                      </div>
                      <fieldset disabled={order.orderStatus === "cancelled" || status === "delivered"} className="grid gap-2 sm:grid-cols-2 disabled:opacity-60">
                        <label className="text-[11px] font-bold text-[#5C164E]">Dự kiến giao cho khách
                          <input ref={(element) => { etaInputRefs.current[draftKey] = element; }} type="datetime-local" value={etaDraft[draftKey] ?? toDatetimeLocal(order.fulfillment.estimatedDeliveryAt)} onChange={(event) => { const value = event.target.value; etaDraftRef.current = { ...etaDraftRef.current, [draftKey]: value }; setEtaDraft((current) => ({ ...current, [draftKey]: value })); }} className="liquid-glass-input mt-1.5 py-2 text-xs" />
                        </label>
                        <label className="text-[11px] font-bold text-[#5C164E]">Đơn vị giao hàng
                          <input value={carrierDraft[draftKey] ?? order.fulfillment.carrier} onChange={(event) => setCarrierDraft((current) => ({ ...current, [draftKey]: event.target.value }))} className="liquid-glass-input mt-1.5 py-2 text-xs" maxLength={120} placeholder="Shop tự giao, GHN..." />
                        </label>
                        <label className="text-[11px] font-bold text-[#5C164E] sm:col-span-2">Mã vận đơn (nếu có)
                          <input value={trackingDraft[draftKey] ?? order.fulfillment.trackingNumber} onChange={(event) => setTrackingDraft((current) => ({ ...current, [draftKey]: event.target.value }))} className="liquid-glass-input mt-1.5 py-2 text-xs" maxLength={120} placeholder="Nhập mã vận đơn để khách tiện tra cứu" />
                        </label>
                      </fieldset>
                      {order.orderStatus !== "cancelled" && status !== "pending" && status !== "delivered" && <button type="button" onClick={() => void handleFulfillmentUpdate(order, { saveDetails: true })} disabled={updatingOrder === draftKey} className="rounded-xl border border-[#5C164E]/30 bg-white/50 px-3 py-2 text-xs font-semibold text-[#5C164E] hover:bg-white/80 disabled:opacity-50">Lưu thông tin giao hàng</button>}
                    </div>

                    <div className="space-y-3">
                      <ul className="space-y-2">
                        {order.items.map((item) => <li key={item.key} className="flex items-center gap-3 rounded-xl border border-white/70 bg-white/40 p-2.5">
                          {item.image && <VariantPhoto focus={item.imageFocus} src={item.image} alt="" className="h-12 w-12 shrink-0 rounded-lg bg-white/60 object-contain" />}
                          <div className="min-w-0 flex-1 text-xs text-[#5C164E]"><p className="font-semibold">{item.name} × {item.quantity}</p><p className="mt-0.5 text-[10px] text-[#5C164E]/70">{[item.colorName, item.variantId, item.packagingLabel].filter(Boolean).join(" · ")}</p>{item.imageIsReference && <strong>Ảnh minh họa chung</strong>}{item.cardMessage && <p className="mt-1 text-[10px] italic">Thiệp: {item.cardMessage}</p>}</div>
                          <span className="shrink-0 text-xs font-bold text-[#5C164E]">{formatVND(item.lineTotal)}</span>
                        </li>)}
                      </ul>
                      <div className="rounded-xl border border-white/70 bg-white/35 p-3">
                        <p className="mb-2 text-[11px] font-bold text-[#5C164E]">Lịch sử xử lý</p>
                        <ol className="space-y-2">
                          {[...order.fulfillment.events].reverse().slice(0, 5).map((event, index) => <li key={`${event.at}-${index}`} className="flex items-start gap-2 text-[10px] text-[#5C164E]/80"><span className={`mt-0.5 h-2 w-2 shrink-0 rounded-full ${index === 0 ? "bg-[#6F8267]" : "bg-[#CBB8C7]"}`} /><span><strong>{event.label}</strong><span className="block">{displayDateTime(event.at)}</span></span></li>)}
                        </ol>
                        {status === "shipping" && <p className="mt-2 border-t border-white/70 pt-2 text-[11px] font-semibold text-[#5C164E]">Khách đang thấy dự kiến giao: {displayDateTime(order.fulfillment.estimatedDeliveryAt)}{order.fulfillment.carrier ? ` · ${order.fulfillment.carrier}` : ""}{order.fulfillment.trackingNumber ? ` · Mã ${order.fulfillment.trackingNumber}` : ""}</p>}
                      </div>
                    </div>
                  </div>

                  {paymentBlocked && <p role="status" className="mt-4 rounded-xl border border-amber-200 bg-amber-50/80 p-3 text-[11px] leading-5 text-amber-950">Đơn đang chờ chủ shop đối soát đủ khoản chuyển trước. Bạn chưa thể nhận đơn này.</p>}
                  {order.orderStatus !== "cancelled" && nextStatus[status] && !paymentBlocked && <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/70 pt-3">
                    <p className="text-[10px] text-[#5C164E]/65">{status === "preparing" ? "Nhập dự kiến giao trước khi bàn giao." : status === "shipping" ? "Sau khi khách nhận hàng, xác nhận hoàn tất tại đây." : "Cập nhật lần lượt để khách theo dõi tiến độ."}</p>
                    <button type="button" onClick={() => void handleFulfillmentUpdate(order, { status: nextStatus[status] })} disabled={updatingOrder === draftKey} className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#5C164E] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#44113B] disabled:opacity-50">{updatingOrder === draftKey ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <PackageCheck className="h-4 w-4" />}{nextLabel[status]}</button>
                  </div>}
                </article>
              );
            })}
          </div>
        )}
      </section>

      <section className="mt-6 grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
        <div className="glass-card p-5 sm:p-6">
          <div className="flex items-center gap-2 text-[#5C164E]"><Plus className="h-5 w-5" /><h2 className="text-xl font-bold">Thêm sản phẩm</h2></div>
          <p className="mt-1 text-xs leading-5 text-[#5C164E]/70">Sản phẩm mới sẽ xuất hiện trong cửa hàng sau khi lưu. Dùng ảnh gốc rõ nét, đường dẫn HTTPS.</p>
          <form onSubmit={handleCreateProduct} className="mt-4 space-y-3.5">
            {accessibleSupplierIds.length > 1 && <label className="block text-xs font-bold text-[#5C164E]">Đăng vào shop
              <select value={productSupplierId} onChange={(event) => setProductSupplierId(event.target.value)} className="liquid-glass-input mt-1.5" required>
                {accessibleSupplierIds.map((supplier) => <option key={supplier} value={supplier}>{supplier}</option>)}
              </select>
            </label>}
            <label className="block text-xs font-bold text-[#5C164E]">Tên sản phẩm
              <input value={name} onChange={(event) => setName(event.target.value)} className="liquid-glass-input mt-1.5" minLength={2} maxLength={120} required />
            </label>
            <label className="block text-xs font-bold text-[#5C164E]">Danh mục
              <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="liquid-glass-input mt-1.5" required>
                {CATEGORIES.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="block text-xs font-bold text-[#5C164E]">Giá bán (đ)
                <input value={price} onChange={(event) => setPrice(event.target.value)} className="liquid-glass-input mt-1.5" type="number" min="1000" max="20000000" step="1000" inputMode="numeric" required />
              </label>
              <label className="block text-xs font-bold text-[#5C164E]">Số lượng
                <input value={stock} onChange={(event) => setStock(event.target.value)} className="liquid-glass-input mt-1.5" type="number" min="0" max="100000" step="1" inputMode="numeric" required />
              </label>
            </div>
            <label className="block text-xs font-bold text-[#5C164E]">Ảnh sản phẩm HTTPS hoặc /images/...
              <span className="relative mt-1.5 block"><ImagePlus className="absolute left-3 top-3 h-4 w-4 text-[#5C164E]/60" /><input value={image} onChange={(event) => setImage(event.target.value)} className="liquid-glass-input pl-10" type="text" maxLength={1000} placeholder="https://..." required /></span>
            </label>
            {image.startsWith("https://") && <div className="overflow-hidden rounded-xl border border-white/70 bg-white/40 p-2"><img src={image} alt="Xem trước ảnh sản phẩm" className="max-h-40 w-full rounded-lg object-contain" onError={(event) => { event.currentTarget.style.display = "none"; }} /></div>}
            <label className="block text-xs font-bold text-[#5C164E]">Mô tả ngắn
              <textarea value={description} onChange={(event) => setDescription(event.target.value)} className="liquid-glass-input mt-1.5 resize-y" rows={3} maxLength={1000} placeholder="Chất liệu, kích thước, thời gian làm..." />
            </label>
            {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50/85 p-3 text-xs text-red-800">{formError}</p>}
            <button type="submit" disabled={savingProduct} className="btn-plum-solid inline-flex w-full items-center justify-center gap-2 px-4 py-3 text-sm font-semibold disabled:opacity-60">
              {savingProduct ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              {savingProduct ? "Đang lưu..." : "Đăng sản phẩm"}
            </button>
          </form>
        </div>

        <div className="glass-card min-w-0 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-[#5C164E]"><Boxes className="h-5 w-5" /><h2 className="text-xl font-bold">Sản phẩm của shop</h2><span className="rounded-full bg-white/60 px-2.5 py-1 text-xs font-semibold">{dashboard?.products.length || 0}</span></div>
            <label className="relative w-full sm:w-60"><Search className="absolute left-3 top-2.5 h-4 w-4 text-[#5C164E]/55" /><input value={search} onChange={(event) => setSearch(event.target.value)} className="liquid-glass-input py-2 pl-9 text-xs" placeholder="Tìm tên hoặc mã sản phẩm" /></label>
          </div>
          <div className="mt-4 max-h-[750px] overflow-auto rounded-xl border border-white/65">
            <table className="w-full min-w-[720px] text-left text-xs">
              <thead className="sticky top-0 bg-[#F8EEF5] text-[#5C164E]"><tr><th className="p-3 font-bold">Sản phẩm</th><th className="p-3 font-bold">Giá</th><th className="p-3 font-bold">Đã bán</th><th className="p-3 font-bold">Doanh thu SP</th><th className="p-3 font-bold">Kho</th></tr></thead>
              <tbody className="divide-y divide-white/65 bg-white/25">
                {filteredProducts.map((product) => {
                  const sales = productSales.get(product.id);
                  const category = getCategoryById(product.categoryId);
                  return (
                    <tr key={product.id} className="text-[#5C164E]">
                      <td className="p-3"><div className="flex min-w-0 items-center gap-3"><img src={product.image} alt="" className="h-12 w-12 shrink-0 rounded-lg border border-white/70 bg-white/60 object-cover" /><div className="min-w-0"><p className="line-clamp-2 font-semibold">{product.name}</p><p className="mt-1 text-[10px] text-[#5C164E]/65">{product.supplier} · {category?.shortName || "Sản phẩm"} · {product.code}</p></div></div></td>
                      <td className="p-3 whitespace-nowrap">{formatVND(product.price)}</td>
                      <td className="p-3">{(sales?.units || 0).toLocaleString("vi-VN")}</td>
                      <td className="p-3 whitespace-nowrap font-semibold">{formatVND(sales?.revenue || 0)}</td>
                      <td className="p-3"><button type="button" onClick={() => void handleAvailability(product)} disabled={updatingProduct === product.id} className={`inline-flex min-w-32 items-center justify-center gap-1.5 rounded-full px-3 py-2 font-semibold disabled:opacity-60 ${product.inStock ? "bg-emerald-100 text-emerald-900" : "bg-rose-100 text-rose-900"}`}>
                        {updatingProduct === product.id ? <LoaderCircle className="h-3.5 w-3.5 animate-spin" /> : product.inStock ? <ArrowDownToLine className="h-3.5 w-3.5" /> : <PackageCheck className="h-3.5 w-3.5" />}
                        {product.inStock ? "Đánh dấu hết" : "Bật nhận đặt"}
                      </button><p className="mt-1">{productStockLabel(product.inStock, product.totalStock)}</p></td>
                    </tr>
                  );
                })}
                {filteredProducts.length === 0 && <tr><td colSpan={5} className="p-8 text-center text-sm text-[#5C164E]/65">{fetching ? "Đang tải sản phẩm..." : "Không tìm thấy sản phẩm."}</td></tr>}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] leading-5 text-[#5C164E]/65">Giá trị này gồm sản phẩm trong đơn chưa hủy, có thể còn chờ thanh toán và không gồm phí vận chuyển. Báo cáo không chứa hoa hồng, tên, số điện thoại, địa chỉ khách hoặc dữ liệu truy cập.</p>
        </div>
      </section>
    </main>
  );
}
