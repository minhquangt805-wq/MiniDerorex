import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { processSePayTransfer } from "@/lib/serverStore";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type SePayPayload = {
  id?: string | number;
  code?: string | null;
  accountNumber?: string;
  content?: string | null;
  description?: string | null;
  transferType?: string;
  transferAmount?: number | string;
  referenceCode?: string | null;
};

function normalizeAccount(value: unknown) {
  return String(value || "").replace(/\D/g, "");
}

function extractOrderCode(...fields: unknown[]) {
  const matches = fields.flatMap((field) =>
    [...String(field ?? "").toUpperCase().matchAll(/(?:^|[^A-Z0-9])(?:DECOREX[\s-]*)?DX[\s-]*(\d{7})[\s-]*([A-F0-9]{4})(?![A-Z0-9])/g)]
      .map((match) => `DX-${match[1]}-${match[2]}`)
  );
  const codes = [...new Set(matches)];
  return codes.length === 1 ? codes[0] : null;
}

export async function POST(request: Request) {
  const secret = process.env.SEPAY_WEBHOOK_SECRET;
  const expectedAccount = normalizeAccount(process.env.SEPAY_BANK_ACCOUNT_NUMBER);
  if (!secret || !expectedAccount) {
    return NextResponse.json(
      { success: false, error: "SePay webhook chưa được cấu hình." },
      { status: 503 }
    );
  }

  const timestamp = request.headers.get("x-sepay-timestamp") || "";
  const signature = request.headers.get("x-sepay-signature") || "";
  const timestampSeconds = Number(timestamp);
  if (!/^\d{1,12}$/.test(timestamp) || !Number.isSafeInteger(timestampSeconds) || Math.abs(Date.now() / 1000 - timestampSeconds) > 300) {
    return NextResponse.json({ success: false, error: "Webhook hết hạn." }, { status: 401 });
  }

  const rawBody = Buffer.from(await request.arrayBuffer());
  if (rawBody.length > 64_000) {
    return NextResponse.json({ success: false, error: "Payload quá lớn." }, { status: 413 });
  }
  const hash = createHmac("sha256", secret).update(`${timestamp}.`).update(rawBody);
  const expectedSignature = `sha256=${hash.digest("hex")}`;
  const receivedSignatureBytes = Buffer.from(signature);
  const expectedSignatureBytes = Buffer.from(expectedSignature);
  if (
    receivedSignatureBytes.length !== expectedSignatureBytes.length ||
    !timingSafeEqual(receivedSignatureBytes, expectedSignatureBytes)
  ) {
    return NextResponse.json({ success: false, error: "Chữ ký webhook không hợp lệ." }, { status: 401 });
  }

  let decoded: unknown;
  try {
    decoded = JSON.parse(rawBody.toString("utf8")) as unknown;
  } catch {
    return NextResponse.json({ success: false, error: "Payload JSON không hợp lệ." }, { status: 400 });
  }
  if (!decoded || typeof decoded !== "object" || Array.isArray(decoded)) {
    return NextResponse.json({ success: false, error: "Payload giao dịch không hợp lệ." }, { status: 400 });
  }
  const payload = decoded as SePayPayload;

  // SePay's "Gửi thử" uses transaction id 0 and sample bank data. The signed
  // request proves the endpoint and shared secret work, but must never be
  // recorded as a real payment or compared with the shop's bank account.
  if (payload.id === 0) {
    return NextResponse.json({ success: true });
  }

  const transactionId = String(payload.id ?? "").trim();
  const accountNumber = normalizeAccount(payload.accountNumber);
  const transferAmount = Number(payload.transferAmount);
  if (!transactionId || transactionId.length > 120 || !Number.isSafeInteger(transferAmount) || transferAmount <= 0 || transferAmount > 2_147_483_647) {
    return NextResponse.json({ success: false, error: "Thông tin giao dịch không hợp lệ." }, { status: 400 });
  }
  if (String(payload.transferType || "").toLowerCase() !== "in") {
    return NextResponse.json({ success: true });
  }
  if (!accountNumber || accountNumber !== expectedAccount) {
    return NextResponse.json({ success: false, error: "Giao dịch không vào tài khoản nhận của shop." }, { status: 400 });
  }

  const transferContent = String(payload.content || "").slice(0, 1000);
  const orderCode = extractOrderCode(payload.code, transferContent);

  try {
    await processSePayTransfer({
      transactionId,
      orderCode,
      accountNumber,
      transferAmount,
      transferContent,
      payload: payload as Record<string, unknown>,
    });
    // SePay accepts a delivery only when the response body is exactly {"success": true}.
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ success: false, error: "Chưa ghi nhận được giao dịch." }, { status: 503 });
  }
}
