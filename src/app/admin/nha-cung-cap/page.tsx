"use client";

import React, { FormEvent, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, KeyRound, LoaderCircle, Store, UserPlus } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";
import { SHOP_SUPPLIERS } from "@/lib/shopSuppliers";

interface SupplierAccount {
  id: string;
  supplierIds: string[];
  name: string;
  email: string;
  phone: string;
  createdAt: string;
}

export default function SupplierAccountsPage() {
  const { user, loading } = useAuth();
  const { showToast } = useStore();
  const [accounts, setAccounts] = useState<SupplierAccount[]>([]);
  const [fetching, setFetching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [supplierIds, setSupplierIds] = useState<string[]>([...SHOP_SUPPLIERS]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");

  const loadAccounts = useCallback(async () => {
    if (user?.role !== "admin") return;
    setFetching(true);
    try {
      const response = await fetch("/api/admin/suppliers", { cache: "no-store" });
      const data = await response.json();
      if (response.ok) setAccounts(Array.isArray(data.accounts) ? data.accounts : []);
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => { void loadAccounts(); }, [loadAccounts]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setFormError("");
    setSaving(true);
    try {
      const response = await fetch("/api/admin/suppliers", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ supplierIds, name, email, phone, password }),
      });
      const data = await response.json();
      if (!response.ok) {
        setFormError(data.error || "Không thể tạo tài khoản nhà cung cấp.");
        return;
      }
      setName("");
      setEmail("");
      setPhone("");
      setPassword("");
      showToast("Đã tạo tài khoản nhà cung cấp.");
      await loadAccounts();
    } catch {
      setFormError("Mất kết nối tới máy chủ. Vui lòng thử lại.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="mx-auto max-w-4xl px-4 pt-32 text-center">Đang kiểm tra quyền truy cập...</div>;
  if (!user) return (
    <div className="mx-auto max-w-xl px-4 pt-32 pb-16 text-center">
      <div className="glass-card p-8">
        <h1 className="font-display text-3xl font-bold text-[#5C164E]">Quản lý nhà cung cấp</h1>
        <p className="mt-3 text-sm text-[#5C164E]/80">Đăng nhập Admin để tạo và quản lý tài khoản nhà cung cấp.</p>
        <Link href="/dang-nhap?next=/admin/nha-cung-cap" className="btn-plum-solid mt-6 inline-flex px-6 py-3 text-sm font-semibold">Đăng nhập Admin</Link>
      </div>
    </div>
  );
  if (user.role !== "admin") return (
    <div className="mx-auto max-w-xl px-4 pt-32 pb-16 text-center">
      <div className="glass-card p-8">
        <h1 className="font-display text-3xl font-bold text-[#5C164E]">Chỉ Admin được quản lý tài khoản</h1>
        <Link href={user.role === "supplier" ? "/nha-cung-cap" : "/tai-khoan"} className="mt-5 inline-flex text-sm font-semibold text-[#5C164E] underline">Quay lại khu vực của bạn</Link>
      </div>
    </div>
  );

  return (
    <main className="mx-auto max-w-[1120px] px-4 pt-[100px] pb-14 sm:px-6">
      <Link href="/admin" className="inline-flex items-center gap-2 text-sm font-semibold text-[#5C164E] hover:underline">
        <ArrowLeft className="h-4 w-4" /> Trở lại quản trị
      </Link>
      <div className="mt-4 glass-card p-6 sm:p-8">
        <span className="inline-flex items-center gap-2 rounded-full bg-[#5C164E] px-3 py-1 text-xs font-bold text-[#F6D58E]"><Store className="h-4 w-4" /> TÀI KHOẢN ĐỐI TÁC</span>
        <h1 className="font-display mt-3 text-3xl font-bold italic text-[#5C164E] sm:text-4xl">Nhà cung cấp</h1>
        <p className="mt-2 max-w-3xl text-sm leading-6 text-[#5C164E]/80">Một chủ có thể dùng một tài khoản để quản lý nhiều shop cùng lúc. Nhà cung cấp xác nhận đơn, cập nhật giao hàng, quản lý sản phẩm và xem doanh thu sản phẩm; tài khoản này không xem được hoa hồng hoặc lượt truy cập.</p>
      </div>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
        <div className="glass-card p-6">
          <div className="flex items-center gap-2 text-[#5C164E]"><UserPlus className="h-5 w-5" /><h2 className="text-xl font-bold">Tạo tài khoản chủ shop</h2></div>
          <form onSubmit={handleCreate} className="mt-5 space-y-4">
              <fieldset className="rounded-2xl border border-white/70 bg-white/35 p-4">
                <legend className="px-1 text-sm font-semibold text-[#5C164E]">Các shop tài khoản này quản lý</legend>
                <div className="mt-1 space-y-2">
                  {SHOP_SUPPLIERS.map((supplier) => <label key={supplier} className="flex cursor-pointer items-center gap-2 text-sm text-[#5C164E]">
                    <input type="checkbox" checked={supplierIds.includes(supplier)} onChange={(event) => setSupplierIds((current) => event.target.checked ? [...new Set([...current, supplier])] : current.filter((entry) => entry !== supplier))} className="h-4 w-4 accent-[#5C164E]" />
                    {supplier}
                  </label>)}
                </div>
                {supplierIds.length === 0 && <p className="mt-2 text-xs text-red-700">Chọn ít nhất một shop.</p>}
              </fieldset>
              <label className="block text-sm font-semibold text-[#5C164E]">Tên người phụ trách
                <input value={name} onChange={(event) => setName(event.target.value)} className="liquid-glass-input mt-1.5" minLength={2} maxLength={120} autoComplete="name" required />
              </label>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-semibold text-[#5C164E]">Email đăng nhập
                  <input value={email} onChange={(event) => setEmail(event.target.value)} className="liquid-glass-input mt-1.5" type="email" autoComplete="email" required />
                </label>
                <label className="block text-sm font-semibold text-[#5C164E]">Số điện thoại (không bắt buộc)
                  <input value={phone} onChange={(event) => setPhone(event.target.value)} className="liquid-glass-input mt-1.5" type="tel" inputMode="tel" pattern="^$|^0[35789][0-9]{8}$" autoComplete="tel" />
                </label>
              </div>
              <label className="block text-sm font-semibold text-[#5C164E]">Mật khẩu khởi tạo
                <span className="relative mt-1.5 block"><KeyRound className="absolute left-3 top-3 h-4 w-4 text-[#5C164E]/60" /><input value={password} onChange={(event) => setPassword(event.target.value)} className="liquid-glass-input pl-10" type="password" minLength={10} autoComplete="new-password" required /></span>
                <span className="mt-1 block text-[11px] font-normal text-[#5C164E]/70">Ít nhất 10 ký tự. Mật khẩu được băm trước khi lưu.</span>
              </label>
              {formError && <p role="alert" className="rounded-xl border border-red-200 bg-red-50/80 p-3 text-sm text-red-800">{formError}</p>}
              <button type="submit" disabled={saving || supplierIds.length === 0} className="btn-plum-solid inline-flex w-full items-center justify-center gap-2 px-5 py-3 text-sm font-semibold disabled:opacity-60">
                {saving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <UserPlus className="h-4 w-4" />}
                {saving ? "Đang tạo..." : "Tạo tài khoản nhà cung cấp"}
              </button>
              <p className="text-[11px] leading-5 text-[#5C164E]/70">Email dùng để đăng nhập; số điện thoại có thể bổ sung sau. Mật khẩu chỉ được băm trước khi lưu.</p>
          </form>
        </div>

        <div className="glass-card p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-[#5C164E]">Tài khoản đã cấp</h2>
            {fetching && <LoaderCircle className="h-4 w-4 animate-spin text-[#5C164E]" />}
          </div>
          <div className="mt-4 space-y-3">
            {accounts.map((account) => (
              <article key={account.id} className="rounded-2xl border border-white/70 bg-white/40 p-4">
                <p className="font-bold text-[#5C164E]">{account.supplierIds.join(" · ") || "Chưa gán shop"}</p>
                <p className="mt-1 text-sm text-[#5C164E]/85">{account.name}</p>
                <p className="mt-1 break-all text-xs text-[#5C164E]/75">{account.email} · {account.phone}</p>
              </article>
            ))}
            {!fetching && accounts.length === 0 && <p className="rounded-xl border border-white/60 bg-white/30 p-4 text-sm text-[#5C164E]/75">Chưa cấp tài khoản nhà cung cấp.</p>}
          </div>
          <p className="mt-5 text-xs leading-5 text-[#5C164E]/70">Shop chỉ nhận quyền sau khi Admin cấp tài khoản. Không dùng chung tài khoản quản trị.</p>
        </div>
      </section>
    </main>
  );
}
