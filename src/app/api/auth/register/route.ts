import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  IdentityConflictError,
  SESSION_COOKIE_NAME,
  StoredUser,
  createSessionToken,
  createUser,
  hashPassword,
  normalizePhone,
  toSafeUser,
} from "@/lib/serverStore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "").trim().toLowerCase();
    const phone = normalizePhone(String(body.phone || ""));
    const address = String(body.address || "").trim();
    const password = String(body.password || "");

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Vui lòng nhập họ và tên hợp lệ." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Vui lòng nhập địa chỉ email hợp lệ." },
        { status: 400 }
      );
    }
    if (!/^0[35789]\d{8}$/.test(phone)) {
      return NextResponse.json(
        { error: "Số điện thoại Việt Nam cần đủ 10 chữ số." },
        { status: 400 }
      );
    }
    if (password.length < 8) {
      return NextResponse.json(
        { error: "Mật khẩu cần tối thiểu 8 ký tự." },
        { status: 400 }
      );
    }

    const { salt, hash } = hashPassword(password);
    const newUser: StoredUser = {
      id: `usr_${crypto.randomBytes(9).toString("hex")}`,
      email,
      username: email.split("@")[0],
      name,
      phone,
      address,
      role: "customer",
      supplierId: null,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };

    const savedUser = await createUser(newUser);
    const safeUser = toSafeUser(savedUser);
    const token = createSessionToken(safeUser);
    const response = NextResponse.json(
      { user: safeUser },
      { status: 201, headers: { "Cache-Control": "private, no-store" } }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    });
    return response;
  } catch (error) {
    if (error instanceof IdentityConflictError) {
      return NextResponse.json(
        {
          error:
            "Email hoặc số điện thoại này đã được dùng cho tài khoản khác. Hãy đăng nhập hoặc dùng thông tin khác.",
        },
        { status: 409 }
      );
    }
    return NextResponse.json(
      { error: "Không thể đăng ký lúc này. Vui lòng thử lại sau." },
      { status: 503 }
    );
  }
}
