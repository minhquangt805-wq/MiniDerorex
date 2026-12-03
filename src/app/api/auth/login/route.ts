import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  createSessionToken,
  readDb,
  toSafeUser,
  verifyPassword,
} from "@/lib/serverStore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const identifier = String(body.email || body.identifier || "")
      .trim()
      .toLowerCase();
    const password = String(body.password || "");

    if (!identifier || !password) {
      return NextResponse.json(
        { error: "Vui lòng nhập đầy đủ email và mật khẩu." },
        { status: 400 }
      );
    }

    const db = readDb();
    const user = db.users.find(
      (u) =>
        u.email.toLowerCase() === identifier ||
        u.username.toLowerCase() === identifier
    );

    if (
      !user ||
      !verifyPassword(password, user.passwordSalt, user.passwordHash)
    ) {
      return NextResponse.json(
        { error: "Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại." },
        { status: 401 }
      );
    }

    const safeUser = toSafeUser(user);
    const token = createSessionToken(safeUser);

    const res = NextResponse.json({ user: safeUser }, { status: 200 });
    res.cookies.set(SESSION_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
      secure: false,
    });
    return res;
  } catch {
    return NextResponse.json(
      { error: "Không thể xử lý yêu cầu đăng nhập." },
      { status: 400 }
    );
  }
}
