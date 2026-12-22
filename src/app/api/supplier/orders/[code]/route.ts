import { NextResponse } from "next/server";
import {
  SupplierFulfillmentConflictError,
  SupplierFulfillmentStatus,
  getCurrentSessionUser,
  getUserSupplierIds,
  getSupplierFulfillmentOrder,
  syncOrderStatusFromSupplierFulfillments,
  updateSupplierFulfillment,
} from "@/lib/serverStore";
import { isShopSupplierId } from "@/lib/shopSuppliers";

const VALID_STATUSES: SupplierFulfillmentStatus[] = [
  "pending",
  "accepted",
  "preparing",
  "shipping",
  "delivered",
];

const NEXT_STATUS: Partial<Record<SupplierFulfillmentStatus, SupplierFulfillmentStatus>> = {
  pending: "accepted",
  accepted: "preparing",
  preparing: "shipping",
  shipping: "delivered",
};

function clean(value: unknown, maxLength: number) {
  return String(value || "").trim().slice(0, maxLength);
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ code: string }> }
) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
    const supplierIds = getUserSupplierIds(user);
    if (user.role !== "supplier" || supplierIds.length === 0) {
      return NextResponse.json({ error: "Tài khoản này không có quyền nhà cung cấp." }, { status: 403 });
    }

    const { code } = await context.params;
    if (!/^[A-Za-z0-9_-]{1,100}$/.test(code)) {
      return NextResponse.json({ error: "Mã đơn hàng không hợp lệ." }, { status: 400 });
    }
    const body = await request.json() as Record<string, unknown>;
    const supplierId = clean(body.supplierId, 120) || (supplierIds.length === 1 ? supplierIds[0] : "");
    if (!isShopSupplierId(supplierId) || !supplierIds.includes(supplierId)) {
      return NextResponse.json({ error: "Chọn shop thuộc quyền quản lý của tài khoản." }, { status: 403 });
    }
    const current = await getSupplierFulfillmentOrder(supplierId, code);
    if (!current) return NextResponse.json({ error: "Không tìm thấy đơn của shop này." }, { status: 404 });
    if (current.orderStatus === "cancelled") {
      return NextResponse.json({ error: "Đơn đã hủy nên không thể cập nhật giao hàng." }, { status: 409 });
    }

    const hasStatus = Object.prototype.hasOwnProperty.call(body, "status");
    const status = hasStatus ? String(body.status) as SupplierFulfillmentStatus : undefined;
    if (hasStatus && !VALID_STATUSES.includes(status!)) {
      return NextResponse.json({ error: "Trạng thái giao hàng không hợp lệ." }, { status: 400 });
    }
    if (status && NEXT_STATUS[current.fulfillment.status] !== status) {
      return NextResponse.json({ error: "Hãy xử lý đơn theo đúng thứ tự trạng thái." }, { status: 409 });
    }
    if (status === "accepted" && current.prepaymentAmount > 0 && !current.prepaymentConfirmed) {
      return NextResponse.json(
        { error: "Đơn đang chờ chủ shop đối soát đủ khoản chuyển trước; chưa thể xác nhận nhận đơn." },
        { status: 409 }
      );
    }
    if (!status && current.fulfillment.status === "delivered") {
      return NextResponse.json({ error: "Đơn đã giao xong, không thể chỉnh thông tin giao hàng." }, { status: 409 });
    }

    const patch: {
      status?: SupplierFulfillmentStatus;
      estimatedDeliveryAt?: string;
      carrier?: string;
      trackingNumber?: string;
    } = {};
    if (status) patch.status = status;

    if (Object.prototype.hasOwnProperty.call(body, "estimatedDeliveryAt")) {
      const rawDate = clean(body.estimatedDeliveryAt, 64);
      if (rawDate) {
        const parsedDate = new Date(rawDate);
        const now = Date.now();
        if (!Number.isFinite(parsedDate.getTime()) || parsedDate.getTime() < now - 60_000 || parsedDate.getTime() > now + 366 * 24 * 60 * 60 * 1000) {
          return NextResponse.json({ error: "Thời gian giao dự kiến cần nằm trong khoảng từ hôm nay đến một năm tới." }, { status: 400 });
        }
        patch.estimatedDeliveryAt = parsedDate.toISOString();
      } else {
        patch.estimatedDeliveryAt = "";
      }
    }
    if (Object.prototype.hasOwnProperty.call(body, "carrier")) {
      patch.carrier = clean(body.carrier, 120);
    }
    if (Object.prototype.hasOwnProperty.call(body, "trackingNumber")) {
      patch.trackingNumber = clean(body.trackingNumber, 120);
    }

    const eta = patch.estimatedDeliveryAt ?? current.fulfillment.estimatedDeliveryAt;
    if (status === "shipping" && !eta) {
      return NextResponse.json({ error: "Hãy nhập thời gian dự kiến giao trước khi bàn giao đơn." }, { status: 400 });
    }
    if (Object.keys(patch).length === 0) {
      return NextResponse.json({ error: "Chưa có thông tin nào để lưu." }, { status: 400 });
    }

    const fulfillment = await updateSupplierFulfillment(
      code,
      supplierId,
      patch,
      status ? current.fulfillment.status : undefined
    );
    if (!fulfillment) return NextResponse.json({ error: "Không tìm thấy đơn của shop này." }, { status: 404 });
    await syncOrderStatusFromSupplierFulfillments(code);
    const updated = await getSupplierFulfillmentOrder(supplierId, code);
    return NextResponse.json(
      { order: updated },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    if (error instanceof SupplierFulfillmentConflictError) {
      return NextResponse.json({ error: error.message }, { status: 409 });
    }
    return NextResponse.json({ error: "Không thể cập nhật đơn hàng. Vui lòng thử tải lại." }, { status: 503 });
  }
}
