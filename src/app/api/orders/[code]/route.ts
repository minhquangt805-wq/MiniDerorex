import { NextResponse } from "next/server";
import {
  OrderStatus,
  getCurrentSessionUser,
  readDb,
  writeDb,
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
  const adminNote =
    typeof body.adminNote === "string" ? body.adminNote.trim() : undefined;

  if (nextStatus && !VALID_STATUSES.includes(nextStatus)) {
    return NextResponse.json(
      { error: "Trạng thái đơn hàng không hợp lệ." },
      { status: 400 }
    );
  }

  const db = readDb();
  const idx = db.orders.findIndex((o) => o.orderCode === code);
  if (idx === -1) {
    return NextResponse.json(
      { error: "Không tìm thấy đơn hàng này." },
      { status: 404 }
    );
  }

  const target = db.orders[idx];

  if (user.role !== "admin") {
    // Customer RBAC: can ONLY cancel their OWN order while still pending
    if (target.userId !== user.id) {
      return NextResponse.json(
        { error: "Bạn không có quyền thao tác trên đơn hàng của người khác." },
        { status: 403 }
      );
    }
    if (nextStatus !== "cancelled" || target.status !== "pending") {
      return NextResponse.json(
        {
          error:
            "Khách hàng chỉ có thể hủy đơn khi đơn đang ở trạng thái Chờ xác nhận.",
        },
        { status: 403 }
      );
    }
    target.status = "cancelled";
    target.updatedAt = new Date().toISOString();
    writeDb(db);
    return NextResponse.json({ order: target }, { status: 200 });
  }

  // Admin full workflow permission
  if (nextStatus) target.status = nextStatus;
  if (adminNote !== undefined) target.adminNote = adminNote;
  target.updatedAt = new Date().toISOString();
  writeDb(db);

  return NextResponse.json({ order: target }, { status: 200 });
}
