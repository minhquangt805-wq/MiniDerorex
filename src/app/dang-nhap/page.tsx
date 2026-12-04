"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { useStore } from "@/context/StoreContext";

function AuthPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "";
  const { user, login, register } = useAuth();
  const { showToast } = useStore();

  const [mode, setMode] = useState<"login" | "register">("login");

  // Sign-in state
  const [loginEmail, setLoginEmail] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Sign-up state
  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPhone, setRegPhone] = useState("");
  const [regPassword, setRegPassword] = useState("");
  const [showRegPw, setShowRegPw] = useState(false);

  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const routeAfterAuth = (role: "admin" | "customer") => {
    if (nextPath.startsWith("/")) {
      const destination = new URL(nextPath, window.location.origin);
      if (destination.origin === window.location.origin) {
        if (destination.pathname.startsWith("/admin") && role !== "admin") {
          router.push("/tai-khoan");
          return;
        }
        router.push(destination.pathname + destination.search + destination.hash);
        return;
      }
    }
    router.push(role === "admin" ? "/admin" : "/tai-khoan");
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await login(loginEmail, loginPassword);
    setSubmitting(false);
    if (res.error || !res.user) {
      setErrorMsg(res.error || "Đăng nhập không thành công.");
      return;
    }
    showToast(
      res.user.role === "admin"
        ? `Xin chào Admin ${res.user.name}!`
        : `Chào mừng ${res.user.name} quay lại DecoreX!`
    );
    routeAfterAuth(res.user.role);
  };

  const handleQuickDemoLogin = async (email: string, password: string) => {
    setMode("login");
    setLoginEmail(email);
    setLoginPassword(password);
    setErrorMsg(null);
    setSubmitting(true);
    const res = await login(email, password);
    setSubmitting(false);
    if (res.error || !res.user) {
      setErrorMsg(res.error || "Không thể đăng nhập nhanh.");
      return;
    }
    showToast(
      res.user.role === "admin"
        ? "Đã đăng nhập tài khoản Quản trị (Admin)"
        : "Đã đăng nhập tài khoản Khách hàng đặt hàng"
    );
    routeAfterAuth(res.user.role);
  };

  const handleSignUp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await register({
      name: regName,
      email: regEmail,
      phone: regPhone,
      address: "",
      password: regPassword,
    });
    setSubmitting(false);
    if (res.error || !res.user) {
      setErrorMsg(res.error || "Không thể tạo tài khoản.");
      return;
    }
    showToast(`Tạo tài khoản thành công! Chào ${res.user.name}`);
    routeAfterAuth(res.user.role);
  };

  return (
    <div
      style={{ backgroundImage: "url('/images/design/login.webp')" }}
      className="decorex-scene decorex-auth relative flex min-h-dvh items-center bg-cover bg-center bg-no-repeat pt-20 pb-10"
    >
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-8 lg:px-14">
        <div className="w-full max-w-[540px] lg:ml-6">
          {/* Primary Liquid-Glass Auth Card (Matches Reference Screen 2 100%) */}
          <section className="liquid-glass-card px-7 py-8 sm:px-9 sm:py-9">
            <h1 className="font-display text-center text-[42px] font-bold italic leading-tight text-[#4B0E36] sm:text-[46px]">
              {mode === "login" ? "Đăng nhập" : "Tạo tài khoản"}
            </h1>

            {errorMsg && (
              <div
                role="alert"
                className="mt-4 flex items-start gap-2 rounded-xl border border-[#FCA5A5] bg-[#FEF2F2]/90 px-3.5 py-2.5 text-xs font-medium text-[#991B1B]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {mode === "login" ? (
              <form onSubmit={handleSignIn} className="mt-6 space-y-4">
                <div>
                  <label
                    htmlFor="login-email"
                    className="mb-1.5 block text-[14px] font-semibold text-[#4B0E36]"
                  >
                    Email
                  </label>
                  <input
                    id="login-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="liquid-glass-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="current-password"
                    className="mb-1.5 block text-[14px] font-semibold text-[#4B0E36]"
                  >
                    Mật khẩu
                  </label>
                  <div className="relative">
                    <input
                      id="current-password"
                      name="password"
                      type={showLoginPw ? "text" : "password"}
                      autoComplete="current-password"
                      enterKeyHint="done"
                      required
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="liquid-glass-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowLoginPw((v) => !v)}
                      aria-label={showLoginPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      aria-pressed={showLoginPw}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#4B0E36]/65 hover:text-[#4B0E36]"
                    >
                      {showLoginPw ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>

                  <div className="mt-2 text-right">
                    <button
                      type="button"
                      onClick={() =>
                        showToast(
                          process.env.NODE_ENV === "development"
                            ? "Chọn nhanh tài khoản mẫu ở thanh bên dưới."
                            : "Để được hỗ trợ đặt lại mật khẩu, liên hệ xinchao@decorex.vn."
                        )
                      }
                      className="text-[13px] font-medium text-[#4B0E36] underline decoration-[#4B0E36]/75 underline-offset-3 hover:opacity-80"
                    >
                      Quên mật khẩu?
                    </button>
                  </div>
                </div>

                <div className="mt-5 space-y-3 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-plum-solid w-full py-3 text-[15.5px] font-semibold disabled:opacity-60"
                  >
                    {submitting ? "Đang đăng nhập..." : "Đăng nhập"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode("register");
                      setErrorMsg(null);
                    }}
                    className="btn-plum-glass-secondary w-full py-3 text-[15.5px] font-semibold"
                  >
                    Tạo tài khoản
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleSignUp} className="mt-5 space-y-3.5">
                <div>
                  <label
                    htmlFor="reg-name"
                    className="mb-1 block text-[13.5px] font-semibold text-[#4B0E36]"
                  >
                    Họ và tên *
                  </label>
                  <input
                    id="reg-name"
                    name="fullname"
                    type="text"
                    autoComplete="name"
                    enterKeyHint="next"
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Nguyễn Minh Anh"
                    className="liquid-glass-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-email"
                    className="mb-1 block text-[13.5px] font-semibold text-[#4B0E36]"
                  >
                    Email *
                  </label>
                  <input
                    id="reg-email"
                    name="email"
                    type="email"
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="ban@example.com"
                    className="liquid-glass-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="reg-phone"
                    className="mb-1 block text-[13.5px] font-semibold text-[#4B0E36]"
                  >
                    Số điện thoại
                  </label>
                  <input
                    id="reg-phone"
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0938682419"
                    className="liquid-glass-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-1 block text-[13.5px] font-semibold text-[#4B0E36]"
                  >
                    Mật khẩu (tối thiểu 6 ký tự) *
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      name="new-password"
                      type={showRegPw ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={6}
                      enterKeyHint="done"
                      required
                      value={regPassword}
                      onChange={(e) => setRegPassword(e.target.value)}
                      className="liquid-glass-input pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowRegPw((v) => !v)}
                      aria-label={showRegPw ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      aria-pressed={showRegPw}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#4B0E36]/65 hover:text-[#4B0E36]"
                    >
                      {showRegPw ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="btn-plum-solid w-full py-3 text-[15px] font-semibold disabled:opacity-60"
                  >
                    {submitting ? "Đang tạo tài khoản..." : "Tạo tài khoản"}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setMode("login");
                      setErrorMsg(null);
                    }}
                    className="btn-plum-glass-secondary w-full py-2.5 text-[14.5px] font-semibold"
                  >
                    Quay lại Đăng nhập
                  </button>
                </div>
              </form>
            )}
          </section>

          {(user || process.env.NODE_ENV === "development") && (
          <div className="liquid-glass-nav-pill mt-3.5 flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11.5px] text-[#4B0E36]">
            {user ? (
              <>
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <UserCheck className="h-3.5 w-3.5 text-[#560D3D]" />
                  <span>Đang đăng nhập: {user.name}</span>
                </span>
                <Link
                  href={user.role === "admin" ? "/admin" : "/tai-khoan"}
                  className="inline-flex items-center gap-1 font-bold underline underline-offset-3"
                >
                  <span>
                    {user.role === "admin" ? "Vào Admin" : "Đơn của tôi"}
                  </span>
                  <ArrowRight className="h-3 w-3" />
                </Link>
              </>
            ) : (
              <>
                <span className="font-semibold">Đăng nhập nhanh:</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      handleQuickDemoLogin("admin@decorex.vn", "Admin@2026")
                    }
                    className="inline-flex items-center gap-1 rounded-full bg-[#560D3D] px-2.5 py-1 font-semibold text-[#FFE8A3] hover:bg-[#3E082B]"
                  >
                    <ShieldCheck className="h-3 w-3" />
                    <span>Admin</span>
                  </button>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={() =>
                      handleQuickDemoLogin(
                        "khachhang@decorex.vn",
                        "Customer@2026"
                      )
                    }
                    className="rounded-full border border-[#4B0E36]/45 bg-white/55 px-2.5 py-1 font-semibold text-[#4B0E36] hover:bg-white/85"
                  >
                    Khách hàng
                  </button>
                </div>
              </>
            )}
          </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center text-sm text-[#4B0E36]">
          Đang tải trang đăng nhập DecoreX...
        </div>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}
