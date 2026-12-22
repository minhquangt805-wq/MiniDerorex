import { NextResponse } from "next/server";
import { getCurrentSessionUser, getUserSupplierIds, updateSupplierProductAvailability } from "@/lib/serverStore";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
    const supplierIds = getUserSupplierIds(user);
    if (user.role !== "supplier" || supplierIds.length === 0) {
      return NextResponse.json({ error: "Tài khoản này không có quyền nhà cung cấp." }, { status: 403 });
    }
    const body = await request.json();
    if (typeof body.inStock !== "boolean") {
      return NextResponse.json({ error: "Trạng thái kho không hợp lệ." }, { status: 400 });
    }
    const { id } = await context.params;
    const updated = await updateSupplierProductAvailability(supplierIds, id, body.inStock);
    if (!updated) return NextResponse.json({ error: "Không tìm thấy sản phẩm thuộc nhà cung cấp này." }, { status: 404 });
    return NextResponse.json({ ok: true, inStock: body.inStock });
  } catch {
    return NextResponse.json({ error: "Không thể cập nhật trạng thái kho." }, { status: 503 });
  }
}
