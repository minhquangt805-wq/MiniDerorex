import crypto from "crypto";
import { NextResponse } from "next/server";
import { recordPageView } from "@/lib/serverStore";

const VISITOR_COOKIE = "decorex_visitor";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const pathname = String(body.pathname || "/");
    if (!pathname.startsWith("/") || pathname.startsWith("/api/")) {
      return NextResponse.json({ ok: true });
    }

    const cookieValue = request.headers
      .get("cookie")
      ?.split(";")
      .map((entry) => entry.trim())
      .find((entry) => entry.startsWith(`${VISITOR_COOKIE}=`))
      ?.slice(VISITOR_COOKIE.length + 1);
    const visitorId = cookieValue && /^[a-f0-9-]{30,40}$/i.test(cookieValue)
      ? cookieValue
      : crypto.randomUUID();
    const visitorHash = crypto.createHash("sha256").update(visitorId).digest("hex");
    await recordPageView(visitorHash, pathname);

    const response = NextResponse.json({ ok: true });
    if (visitorId !== cookieValue) {
      response.cookies.set(VISITOR_COOKIE, visitorId, {
        httpOnly: true,
        sameSite: "lax",
        secure: process.env.NODE_ENV === "production",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return response;
  } catch {
    return NextResponse.json({ ok: false }, { status: 503 });
  }
}
