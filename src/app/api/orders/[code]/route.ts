import { NextResponse } from "next/server";
import {
  OrderStatus,
  PaymentStatus,
  getCurrentSessionUser,
  getOrderByCode,
  updateOrder,
} from "@/lib/serverStore";

const VALID_STATUSES: OrderStatus[] = [
  "pending",
  "crafting",
  "shipping",
  "completed",
  "cancelled",
];
const VALID_PAYMENT_STATUSES: PaymentStatus[] = [
  "awaiting_deposit",
  "awaiting_transfer",
  "cod_due",
  "paid",
];

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để cập nhật đơn hàng." },
        { status: 401 }
      );
    }

    const { code } = await context.params;
    const body = await request.json();
    const nextStatus = body.status as OrderStatus | undefined;
    const paymentStatus = body.paymentStatus as PaymentStatus | undefined;
    const adminNote =
      typeof body.adminNote === "string" ? body.adminNote.trim().slice(0, 1200) : undefined;

    if (nextStatus && !VALID_STATUSES.includes(nextStatus)) {
      return NextResponse.json(
        { error: "Trạng thái đơn hàng không hợp lệ." },
        { status: 400 }
      );
    }
    if (paymentStatus && !VALID_PAYMENT_STATUSES.includes(paymentStatus)) {
      return NextResponse.json(
        { error: "Trạng thái thanh toán không hợp lệ." },
        { status: 400 }
      );
    }
    if (user.role !== "admin" && paymentStatus) {
      return NextResponse.json(
        { error: "Chỉ quản trị viên mới được xác nhận khoản chuyển khoản." },
        { status: 403 }
      );
    }

    const target = await getOrderByCode(code);
    if (!target) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng này." },
        { status: 404 }
      );
    }

    if (user.role !== "admin") {
      if (target.userId !== user.id) {
        return NextResponse.json(
          { error: "Bạn không có quyền thao tác trên đơn hàng của người khác." },
          { status: 403 }
        );
      }
      if (nextStatus !== "cancelled" || target.status !== "pending") {
        return NextResponse.json(
          { error: "Khách hàng chỉ có thể hủy đơn đang chờ xác nhận." },
          { status: 403 }
        );
      }
    }

    const updated = await updateOrder(code, {
      ...(nextStatus ? { status: nextStatus } : {}),
      ...(adminNote !== undefined ? { adminNote } : {}),
      ...(paymentStatus ? { paymentStatus } : {}),
      updatedAt: new Date().toISOString(),
    });
    if (!updated) {
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng này." },
        { status: 404 }
      );
    }
    return NextResponse.json({ order: updated }, { status: 200 });
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật đơn hàng lúc này. Vui lòng thử lại." },
      { status: 503 }
    );
  }
}
