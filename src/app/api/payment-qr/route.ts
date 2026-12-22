import QRCode from "qrcode";
import { NextResponse } from "next/server";
import { buildPaymentQr } from "@/lib/paymentQr";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const amount = Number(url.searchParams.get("amount"));
  const code = url.searchParams.get("code") || "";

  try {
    const payload = buildPaymentQr(amount, code);
    const image = await QRCode.toBuffer(payload, {
      type: "png",
      errorCorrectionLevel: "M",
      margin: 3,
      width: 512,
    });
    return new NextResponse(new Uint8Array(image), {
      headers: {
        "Content-Type": "image/png",
        "Cache-Control": "public, max-age=3600, s-maxage=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Mã QR thanh toán không hợp lệ." }, { status: 400 });
  }
}
