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
    if (user.role === "supplier") {
      return NextResponse.json(
        { error: "Tài khoản nhà cung cấp không được thao tác trên hồ sơ đơn hàng." },
        { status: 403 }
      );
    }

    const { code } = await context.params;
    const body = await request.json();
    const nextStatus = body.status as OrderStatus | undefined;
    const hasAmountPaid = Object.prototype.hasOwnProperty.call(body, "amountPaid");
    const amountPaid = typeof body.amountPaid === "number" ? body.amountPaid : undefined;
    if (Object.prototype.hasOwnProperty.call(body, "paymentStatus")) {
      return NextResponse.json(
        { error: "Trạng thái thanh toán được tính theo số tiền đã đối soát; không thể chọn thủ công." },
        { status: 400 }
      );
    }
    const adminNote =
      typeof body.adminNote === "string" ? body.adminNote.trim().slice(0, 1200) : undefined;

    if (nextStatus && !VALID_STATUSES.includes(nextStatus)) {
      return NextResponse.json(
        { error: "Trạng thái đơn hàng không hợp lệ." },
        { status: 400 }
      );
    }
    if (
      hasAmountPaid &&
      (!Number.isSafeInteger(amountPaid) || amountPaid! < 0)
    ) {
      return NextResponse.json(
        { error: "Số tiền đã nhận phải là số nguyên không âm." },
        { status: 400 }
      );
    }
    if (hasAmountPaid && user.role !== "admin") {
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
    if (hasAmountPaid && target.status === "cancelled") {
      return NextResponse.json(
        { error: "Đơn đã hủy. Hãy đối soát khoản tiền đã ghi nhận trước khi xử lý tiếp." },
        { status: 409 }
      );
    }
    if (user.role === "admin" && nextStatus && nextStatus !== "cancelled") {
      return NextResponse.json(
        { error: "Trạng thái đơn tự đồng bộ theo tiến độ nhà cung cấp; không thể chỉnh tay." },
        { status: 409 }
      );
    }
    if (hasAmountPaid && /vietqr|chuyển khoản/i.test(target.paymentMethod)) {
      return NextResponse.json(
        { error: "Tiền chuyển khoản được cập nhật tự động từ webhook ngân hàng; không nhập tay." },
        { status: 409 }
      );
    }
    if (hasAmountPaid && amountPaid! > target.total) {
      return NextResponse.json(
        { error: "Số tiền đã nhận không thể lớn hơn tổng giá trị đơn hàng." },
        { status: 400 }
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

    const derivedPaymentStatus: PaymentStatus | undefined = hasAmountPaid
      ? amountPaid! >= target.total
        ? "paid"
        : amountPaid! > 0
          ? "partially_paid"
          : target.depositRequired
            ? "awaiting_deposit"
            : /vietqr|chuyển khoản/i.test(target.paymentMethod)
              ? "awaiting_transfer"
              : "cod_due"
      : undefined;

    const cancelling = nextStatus === "cancelled";
    if (cancelling && (target.amountPaid > 0 ||
      target.paymentStatus === "paid" ||
      target.paymentStatus === "partially_paid" ||
      (amountPaid ?? 0) > 0)) {
      return NextResponse.json(
        { error: "Đơn đã nhận tiền. Hãy liên hệ shop để xử lý hoàn tiền trước khi hủy." },
        { status: 409 }
      );
    }
    const updated = await updateOrder(
      code,
      {
        ...(nextStatus ? { status: nextStatus } : {}),
        ...(adminNote !== undefined ? { adminNote } : {}),
        ...(hasAmountPaid ? { amountPaid: amountPaid!, paymentStatus: derivedPaymentStatus } : {}),
        updatedAt: new Date().toISOString(),
      },
      cancelling ? target.status : undefined
    );
    if (!updated) {
      if (hasAmountPaid) {
        return NextResponse.json(
          { error: "Đơn vừa thay đổi. Hãy tải lại trước khi cập nhật tiền COD." },
          { status: 409 }
        );
      }
      if (cancelling) {
        return NextResponse.json(
          { error: "Đơn vừa được cập nhật. Hãy làm mới và kiểm tra trước khi hủy." },
          { status: 409 }
        );
      }
      return NextResponse.json(
        { error: "Không tìm thấy đơn hàng này." },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { order: updated },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Không thể cập nhật đơn hàng lúc này. Vui lòng thử lại." },
      { status: 503 }
    );
  }
}
