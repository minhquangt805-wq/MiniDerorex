import { NextResponse } from "next/server";
import { getCurrentSessionUser } from "@/lib/serverStore";

export async function GET() {
  try {
    const user = await getCurrentSessionUser();
    return NextResponse.json(
      { user },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { user: null, error: "Chưa kiểm tra được phiên đăng nhập. Vui lòng tải lại." },
      { status: 503, headers: { "Cache-Control": "private, no-store" } }
    );
  }
}
