"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type UserRole = "admin" | "customer" | "supplier";

export interface AuthUser {
  id: string;
  email: string;
  username: string;
  name: string;
  phone: string;
  address: string;
  role: UserRole;
  supplierId?: string | null;
  supplierIds?: string[];
}

interface LoginResult {
  user?: AuthUser;
  error?: string;
}

interface RegisterPayload {
  name: string;
  email: string;
  phone: string;
  address: string;
  password: string;
}

interface AuthContextValue {
  user: AuthUser | null;
  loading: boolean;
  login: (identifier: string, password: string) => Promise<LoginResult>;
  register: (payload: RegisterPayload) => Promise<LoginResult>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  updateAddress: (address: string) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = await res.json();
        setUser(data.user || null);
      } else {
        setUser(null);
      }
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const login = useCallback(
    async (identifier: string, password: string): Promise<LoginResult> => {
      try {
        const res = await fetch("/api/auth/login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ identifier, password }),
        });
        const data = await res.json();
        if (!res.ok) {
          return { error: data.error || "Đăng nhập không thành công." };
        }
        setUser(data.user);
        return { user: data.user };
      } catch {
        return { error: "Không thể kết nối máy chủ. Vui lòng thử lại." };
      }
    },
    []
  );

  const register = useCallback(
    async (payload: RegisterPayload): Promise<LoginResult> => {
      try {
        const res = await fetch("/api/auth/register", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) {
          return { error: data.error || "Đăng ký không thành công." };
        }
        setUser(data.user);
        return { user: data.user };
      } catch {
        return { error: "Không thể kết nối máy chủ. Vui lòng thử lại." };
      }
    },
    []
  );

  const logout = useCallback(async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
    } finally {
      setUser(null);
    }
  }, []);

  const updateAddress = useCallback((address: string) => {
    setUser((current) => current ? { ...current, address } : current);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ user, loading, login, register, logout, refreshUser, updateAddress }),
    [user, loading, login, register, logout, refreshUser, updateAddress]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used inside AuthProvider");
  }
  return ctx;
}
