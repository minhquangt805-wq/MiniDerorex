import { NextResponse } from "next/server";
import {
  getCurrentSessionUser,
  getUserSupplierIds,
  getSupplierSalesSummary,
  listSupplierProducts,
} from "@/lib/serverStore";

export async function GET() {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
    const supplierIds = getUserSupplierIds(user);
    if (user.role !== "supplier" || supplierIds.length === 0) {
      return NextResponse.json({ error: "Tài khoản này không có quyền nhà cung cấp." }, { status: 403 });
    }
    const [products, sales] = await Promise.all([
      listSupplierProducts(supplierIds),
      getSupplierSalesSummary(supplierIds),
    ]);
    return NextResponse.json(
      { supplierIds, products, sales },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Không thể tải dữ liệu nhà cung cấp." }, { status: 503 });
  }
}
