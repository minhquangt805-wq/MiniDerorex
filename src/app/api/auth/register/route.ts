import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  StoredUser,
  createSessionToken,
  hashPassword,
  readDb,
  toSafeUser,
  writeDb,
} from "@/lib/serverStore";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name || "").trim();
    const email = String(body.email || "")
      .trim()
      .toLowerCase();
    const phone = String(body.phone || "").trim();
    const address = String(body.address || "").trim();
    const password = String(body.password || "");

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Vui lòng nhập họ và tên hợp lệ." },
        { status: 400 }
      );
    }
    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { error: "Vui lòng nhập địa chỉ email hợp lệ." },
        { status: 400 }
      );
    }
    if (password.length < 6) {
      return NextResponse.json(
        { error: "Mật khẩu cần tối thiểu 6 ký tự." },
        { status: 400 }
      );
    }

    const db = readDb();
    const exists = db.users.some((u) => u.email.toLowerCase() === email);
    if (exists) {
      return NextResponse.json(
        { error: "Email này đã được đăng ký. Vui lòng đăng nhập." },
        { status: 409 }
      );
    }

    const { salt, hash } = hashPassword(password);
    // Strict server-side role enforcement: self-signup ALWAYS creates a customer account
    const newUser: StoredUser = {
      id: `usr_${crypto.randomBytes(6).toString("hex")}`,
      email,
      username: email.split("@")[0],
      name,
      phone,
      address,
      role: "customer",
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };

    db.users.push(newUser);
    writeDb(db);

    const safeUser = toSafeUser(newUser);
    const token = createSessionToken(safeUser);
    const res = NextResponse.json({ user: safeUser }, { status: 201 });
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
      { error: "Không thể đăng ký tài khoản lúc này." },
      { status: 400 }
    );
  }
}
