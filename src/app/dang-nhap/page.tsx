"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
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
  const [loginIdentifier, setLoginIdentifier] = useState("");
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

  const routeAfterAuth = (role: "admin" | "customer" | "supplier") => {
    if (nextPath && nextPath.startsWith("/")) {
      if (nextPath.startsWith("/admin") && role !== "admin") {
        router.push(role === "supplier" ? "/nha-cung-cap" : "/tai-khoan");
        return;
      }
      if (nextPath.startsWith("/nha-cung-cap") && role !== "supplier") {
        router.push(role === "admin" ? "/admin" : "/tai-khoan");
        return;
      }
      if (role === "supplier" && !nextPath.startsWith("/nha-cung-cap")) {
        router.push("/nha-cung-cap");
        return;
      }
      router.push(nextPath);
      return;
    }
    router.push(role === "admin" ? "/admin" : role === "supplier" ? "/nha-cung-cap" : "/tai-khoan");
  };

  const handleSignIn = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmitting(true);
    const res = await login(loginIdentifier, loginPassword);
    setSubmitting(false);
    if (res.error || !res.user) {
      setErrorMsg(res.error || "Đăng nhập không thành công.");
      return;
    }
    showToast(
      res.user.role === "admin"
        ? `Xin chào Admin ${res.user.name}!`
        : res.user.role === "supplier"
          ? `Xin chào nhà cung cấp ${res.user.name}!`
          : `Chào mừng ${res.user.name} quay lại DecoreX!`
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
    <div className="relative flex min-h-dvh items-center pt-20 pb-10">
      <div className="mx-auto w-full max-w-[1320px] px-4 sm:px-8 lg:px-14">
        <div className="w-full max-w-[432px] lg:ml-6">
          {/* Primary Liquid-Glass Auth Card (Matches _design-refs/02-dang-nhap.jpg) */}
          <section className="glass-card px-7 py-8 sm:px-9 sm:py-9">
            <h1 className="font-display text-center text-[42px] font-bold italic leading-tight text-[#5C164E] sm:text-[46px]">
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
                    htmlFor="login-identifier"
                    className="mb-1.5 block text-[14px] font-semibold text-[#5C164E]"
                  >
                    Email hoặc số điện thoại
                  </label>
                  <input
                    id="login-identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    spellCheck={false}
                    enterKeyHint="next"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="Email hoặc số điện thoại đã đăng ký"
                    className="liquid-glass-input"
                  />
                </div>

                <div>
                  <label
                    htmlFor="current-password"
                    className="mb-1.5 block text-[14px] font-semibold text-[#5C164E]"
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#5C164E]/65 hover:text-[#5C164E]"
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
                          "Hãy nhắn shop để được hỗ trợ đặt lại mật khẩu nhé."
                        )
                      }
                      className="text-[13px] font-medium text-[#5C164E] underline decoration-[#5C164E]/75 underline-offset-3 hover:opacity-80"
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
                    className="mb-1 block text-[13.5px] font-semibold text-[#5C164E]"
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
                    className="mb-1 block text-[13.5px] font-semibold text-[#5C164E]"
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
                    className="mb-1 block text-[13.5px] font-semibold text-[#5C164E]"
                  >
                    Số điện thoại *
                  </label>
                  <input
                    id="reg-phone"
                    name="tel"
                    type="tel"
                    autoComplete="tel"
                    enterKeyHint="next"
                    required
                    pattern="^0[35789][0-9]{8}$"
                    value={regPhone}
                    onChange={(e) => setRegPhone(e.target.value)}
                    placeholder="0938682419"
                    className="liquid-glass-input"
                  />
                  <p className="mt-1 text-[11px] leading-relaxed text-[#5C164E]/70">
                    Mỗi email và số điện thoại chỉ đăng ký được một tài khoản.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="new-password"
                    className="mb-1 block text-[13.5px] font-semibold text-[#5C164E]"
                  >
                    Mật khẩu (tối thiểu 8 ký tự) *
                  </label>
                  <div className="relative">
                    <input
                      id="new-password"
                      name="new-password"
                      type={showRegPw ? "text" : "password"}
                      autoComplete="new-password"
                      minLength={8}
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
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-[#5C164E]/65 hover:text-[#5C164E]"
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

          {/* Account shortcut shown only after successful sign-in */}
          {user && (
            <div className="liquid-glass-nav-pill mt-3.5 flex flex-wrap items-center justify-between gap-2 px-4 py-2 text-[11.5px] text-[#5C164E]">
              <span className="inline-flex items-center gap-1.5 font-medium">
                <UserCheck className="h-3.5 w-3.5 text-[#5C164E]" />
                <span>Đang đăng nhập: {user.name}</span>
              </span>
              <Link
                href={user.role === "admin" ? "/admin" : user.role === "supplier" ? "/nha-cung-cap" : "/tai-khoan"}
                className="inline-flex items-center gap-1 font-bold underline underline-offset-3"
              >
                <span>{user.role === "admin" ? "Vào quản trị" : user.role === "supplier" ? "Khu nhà cung cấp" : "Đơn của tôi"}</span>
                <ArrowRight className="h-3 w-3" />
              </Link>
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
        <div className="flex min-h-dvh items-center justify-center text-sm text-[#5C164E]">
          Đang tải trang đăng nhập DecoreX...
        </div>
      }
    >
      <AuthPageContent />
    </Suspense>
  );
}
