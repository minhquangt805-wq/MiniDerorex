import { NextResponse } from "next/server";
import {
  ServerOrder,
  ServerOrderItem,
  getCurrentSessionUser,
  readDb,
  resolveSupplierForProduct,
  writeDb,
} from "@/lib/serverStore";

export async function GET() {
  const user = await getCurrentSessionUser();
  if (!user) {
    return NextResponse.json(
      { error: "Vui lòng đăng nhập để xem đơn hàng." },
      { status: 401 }
    );
  }

  const db = readDb();
  const sorted = [...db.orders].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  if (user.role === "admin") {
    const activeOrders = sorted.filter((o) => o.status !== "cancelled");
    const totalRevenue = activeOrders.reduce((s, o) => s + o.total, 0);
    const totalSubtotal = activeOrders.reduce((s, o) => s + o.subtotal, 0);
    const totalCommission25 = activeOrders.reduce(
      (s, o) => s + o.platformCommission25,
      0
    );
    const totalSupplierPayout75 = activeOrders.reduce(
      (s, o) => s + o.supplierPayout75,
      0
    );
    const pendingCount = sorted.filter((o) => o.status === "pending").length;
    const customerCount = db.users.filter((u) => u.role === "customer").length;

    return NextResponse.json(
      {
        role: "admin",
        orders: sorted,
        stats: {
          totalOrders: sorted.length,
          pendingCount,
          customerCount,
          totalRevenue,
          totalSubtotal,
          totalCommission25,
          totalSupplierPayout75,
        },
      },
      { status: 200 }
    );
  }

  // Strict customer isolation: return ONLY orders belonging to the authenticated customer
  const myOrders = sorted.filter((o) => o.userId === user.id);
  return NextResponse.json(
    {
      role: "customer",
      orders: myOrders,
    },
    { status: 200 }
  );
}

export async function POST(request: Request) {
  const user = await getCurrentSessionUser();

  try {
    const body = await request.json();
    const customerName = String(body.customerName || "").trim();
    const phone = String(body.phone || "").trim();
    const email = String(
      body.email || user?.email || "khachhang-nhanh@decorex.vn"
    ).trim();
    const address = String(body.address || "").trim();
    const shippingMethod = String(body.shippingMethod || "").trim();
    const paymentMethod = String(body.paymentMethod || "").trim();
    const isGiftHidePrice = Boolean(body.isGiftHidePrice);
    const deliveryDate = String(body.deliveryDate || "Sớm nhất có thể").trim();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || !phone || !address || rawItems.length === 0) {
      return NextResponse.json(
        { error: "Thiếu thông tin người nhận hoặc giỏ hàng đang trống." },
        { status: 400 }
      );
    }

    const items: ServerOrderItem[] = rawItems.map(
      (item: Record<string, unknown>) => {
        const productId = String(item.productId || "");
        const rawImage = String(item.image || "");
        // Keep base64 thumbnails capped so JSON store stays lean
        const safeImage =
          rawImage.startsWith("data:image/") && rawImage.length > 350000
            ? "/images/hero/slide-1-tulip-bouquet.jpg"
            : rawImage;
        return {
          key: String(item.key || `${productId}_${Date.now()}`),
          productId,
          name: String(item.name || "Sản phẩm DecoreX"),
          slug: String(item.slug || ""),
          image: safeImage,
          basePrice: Math.max(0, Number(item.basePrice) || 0),
          extraPrice: Math.max(0, Number(item.extraPrice) || 0),
          packagingLabel: String(item.packagingLabel || ""),
          colorName: String(item.colorName || ""),
          cardMessage: String(item.cardMessage || ""),
          quantity: Math.max(1, Math.min(99, Number(item.quantity) || 1)),
          supplier: resolveSupplierForProduct(productId),
        };
      }
    );

    const subtotal = items.reduce(
      (s, it) => s + (it.basePrice + it.extraPrice) * it.quantity,
      0
    );
    const discount = Math.max(0, Math.min(subtotal, Number(body.discount) || 0));
    const shippingFee = Math.max(0, Number(body.shippingFee) || 0);
    const total = Math.max(0, subtotal - discount + shippingFee);
    const netMerchandise = Math.max(0, subtotal - discount);
    const platformCommission25 = Math.round(netMerchandise * 0.25);
    const supplierPayout75 = netMerchandise - platformCommission25;

    const db = readDb();
    const orderCode = `DX-${Math.floor(10000 + Math.random() * 89999)}`;
    const nowIso = new Date().toISOString();

    const newOrder: ServerOrder = {
      orderCode,
      userId: user ? user.id : "guest",
      userEmail: user ? user.email : email,
      status: "pending",
      createdAt: nowIso,
      updatedAt: nowIso,
      customerName,
      phone,
      email,
      address,
      shippingMethod: shippingMethod || "Giao tiêu chuẩn toàn quốc (2–4 ngày)",
      paymentMethod: paymentMethod || "Thanh toán khi nhận hàng (COD)",
      isGiftHidePrice,
      deliveryDate,
      subtotal,
      discount,
      shippingFee,
      total,
      platformCommission25,
      supplierPayout75,
      adminNote: "",
      items,
    };

    db.orders.unshift(newOrder);
    writeDb(db);

    return NextResponse.json({ order: newOrder }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Không thể tạo đơn hàng lúc này. Vui lòng thử lại." },
      { status: 400 }
    );
  }
}
