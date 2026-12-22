import { NextResponse } from "next/server";
import {
  getCurrentSessionUser,
  getUserSupplierIds,
  listSupplierFulfillmentOrders,
} from "@/lib/serverStore";

export async function GET() {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
    const supplierIds = getUserSupplierIds(user);
    if (user.role !== "supplier" || supplierIds.length === 0) {
      return NextResponse.json({ error: "Tài khoản này không có quyền nhà cung cấp." }, { status: 403 });
    }
    const orders = await listSupplierFulfillmentOrders(supplierIds);
    return NextResponse.json(
      { orders },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Chưa tải được đơn của shop. Hãy kiểm tra cấu hình dữ liệu xử lý đơn rồi thử lại." },
      { status: 503 }
    );
  }
}
