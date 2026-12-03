import { NextResponse } from "next/server";
import { SESSION_COOKIE_NAME } from "@/lib/serverStore";

export async function POST() {
  const res = NextResponse.json({ ok: true }, { status: 200 });
  res.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 0,
    secure: false,
  });
  return res;
}
