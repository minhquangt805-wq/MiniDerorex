import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  findUserByIdentifier,
  toSafeUser,
  verifyPassword,
} from "@/lib/serverStore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = String(body.identifier || body.email || "").trim();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Vui lòng nhập email hoặc số điện thoại cùng mật khẩu." },
        { status: 400 }
      );
    }

    const user = await findUserByIdentifier(identifier);
    if (
      !user ||
      !verifyPassword(password, user.passwordSalt, user.passwordHash)
    ) {
      return NextResponse.json(
        { error: "Thông tin đăng nhập chưa chính xác. Vui lòng kiểm tra lại." },
        { status: 401 }
      );
    }

    const safeUser = toSafeUser(user);
    const token = createSessionToken(safeUser);
    const response = NextResponse.json(
      { user: safeUser },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
    response.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: process.env.NODE_ENV === "production",
    });
    return response;
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý đăng nhập. Vui lòng thử lại sau." },
      { status: 503 }
    );
  }
}
