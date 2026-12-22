import { isReferencePhoto } from "@/lib/productImages";
import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  BOUQUET_ADDONS,
  FLOWER_STEMS,
  WRAPPING_PAPERS,
} from "@/data/bouquetBuilder";
import {
  COUPONS,
  MAX_ORDER_LINE_QUANTITY,
  SITE_CONFIG,
} from "@/data/catalog";
import {
  CustomerFulfillmentSummary,
  ServerOrder,
  ServerOrderItem,
  createOrder,
  ensureSupplierFulfillmentsForOrder,
  getAdminOrderStats,
  getCurrentSessionUser,
  getShopProductsByIds,
  getVisitorStats,
  listCustomerFulfillmentSummaries,
  listOrders,
  normalizePhone,
  updateUserAddress,
} from "@/lib/serverStore";

function text(value: unknown, maxLength: number) {
  return String(value || "").trim().slice(0, maxLength);
}

function safeImage(value: unknown) {
  const image = String(value || "");
  if (image.startsWith("data:image/") && image.length > 350000) {
    return "/images/hero/slide-1-tulip-bouquet.jpg";
  }
  if (image.startsWith("/")) return image.slice(0, 500);
  if (/^https:\/\//i.test(image)) return image.slice(0, 1000);
  if (image.startsWith("data:image/")) return image;
  return "";
}

function calculateCustomBouquet(item: Record<string, unknown>) {
  const selection = item.customBouquet as
    | {
        paperId?: unknown;
        stems?: unknown;
        addonIds?: unknown;
      }
    | undefined;
  if (!selection || !Array.isArray(selection.stems) || !Array.isArray(selection.addonIds)) {
    throw new Error("Giỏ hàng có bó tự mix thiếu chi tiết cấu hình. Hãy tạo lại bó hoa.");
  }
  const paper = WRAPPING_PAPERS.find((entry) => entry.id === String(selection.paperId || ""));
  if (!paper) throw new Error("Mẫu giấy gói không còn tồn tại. Hãy tạo lại bó hoa.");

  const stems: Array<{ id: string; quantity: number }> = [];
  let stemsCost = 0;
  for (const raw of selection.stems) {
    if (!raw || typeof raw !== "object") throw new Error("Cấu hình cành hoa không hợp lệ.");
    const row = raw as Record<string, unknown>;
    const id = String(row.id || "");
    const quantity = Number(row.quantity);
    const definition = FLOWER_STEMS.find((entry) => entry.id === id);
    if (!definition || !Number.isInteger(quantity) || quantity < 1 || quantity > 30) {
      throw new Error("Có cành hoa trong bó không hợp lệ. Hãy tạo lại bó hoa.");
    }
    stems.push({ id, quantity });
    stemsCost += definition.price * quantity;
  }
  if (stems.length === 0) throw new Error("Bó tự mix cần có ít nhất một cành hoa.");

  const addonIds = [...new Set(selection.addonIds.map((value) => String(value)))];
  const addons = addonIds.map((id) => BOUQUET_ADDONS.find((entry) => entry.id === id));
  if (addons.some((entry) => !entry)) {
    throw new Error("Có phụ kiện trong bó không hợp lệ. Hãy tạo lại bó hoa.");
  }
  const addonsCost = addons.reduce((sum, entry) => sum + (entry?.price || 0), 0);
  const customBouquet = { paperId: paper.id, stems, addonIds };
  const recipe = [
    ...stems.map(({ id, quantity }) => {
      const stem = FLOWER_STEMS.find((entry) => entry.id === id)!;
      return `${quantity}× ${stem.shortName}`;
    }),
    ...addons.map((entry) => entry!.name),
  ].join(" • ");

  return {
    customBouquet,
    paperName: paper.name,
    recipe,
    unitPrice: paper.price + stemsCost + addonsCost,
  };
}

async function validateItems(rawItems: unknown): Promise<ServerOrderItem[]> {
  if (!Array.isArray(rawItems) || rawItems.length === 0 || rawItems.length > 50) {
    throw new Error("Giỏ hàng trống hoặc có quá nhiều dòng sản phẩm.");
  }
  const productIds = rawItems.flatMap((raw) => {
    if (!raw || typeof raw !== "object") return [];
    const id = text((raw as Record<string, unknown>).productId, 100);
    return id && id !== "custom-bouquet" ? [id] : [];
  });
  const productsById = await getShopProductsByIds(productIds);

  return Promise.all(rawItems.map(async (raw, index) => {
    if (!raw || typeof raw !== "object") throw new Error("Sản phẩm trong giỏ không hợp lệ.");
    const item = raw as Record<string, unknown>;
    const productId = text(item.productId, 100);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > MAX_ORDER_LINE_QUANTITY) {
      throw new Error("Số lượng sản phẩm không hợp lệ.");
    }
    const key = text(item.key, 180) || `${productId}_${index}`;
    const cardMessage = text(item.cardMessage, 500);

    if (productId === "custom-bouquet") {
      const custom = calculateCustomBouquet(item);
      return {
        key,
        productId,
        name: text(item.name, 120) || "Bó Hoa Len Tự Thiết Kế DecoreX",
        slug: "custom-bouquet",
        image: safeImage(item.image),
        basePrice: custom.unitPrice,
        extraPrice: 0,
        packagingLabel: custom.recipe,
        colorName: custom.paperName,
        cardMessage,
        quantity,
        supplier: "Xưởng Tự Mix DecoreX",
        customBouquet: custom.customBouquet,
      };
    }

    const product = productsById.get(productId);
    if (!product) throw new Error("Có sản phẩm không còn trong danh mục. Hãy tải lại giỏ hàng.");
    if (!product.inStock) {
      throw new Error(`“${product.name}” hiện đã hết hàng. Vui lòng chọn sản phẩm khác.`);
    }
    const chosenVariantName = text(item.colorName, 120);
    const chosenVariantId = text(item.variantId, 120);
    const variantById = chosenVariantId
      ? product.variants.find((entry) => entry.id === chosenVariantId)
      : undefined;
    if (chosenVariantId && !variantById) {
      throw new Error(`Phân loại của “${product.name}” đã thay đổi. Hãy chọn lại mẫu.`);
    }
    const variant =
      variantById ||
      product.variants.find((entry) => entry.name === chosenVariantName) ||
      (product.variants.length === 1 ? product.variants[0] : undefined);
    if (!variant) throw new Error(`Không tìm thấy phân loại của “${product.name}”. Hãy chọn lại mẫu.`);
    const packagingLabel = text(item.packagingLabel, 180);
    const packaging = product.packagingOptions.find((entry) => entry.label === packagingLabel);
    if (!packaging) throw new Error(`Quy cách gói của “${product.name}” không còn hợp lệ. Hãy chọn lại.`);

    return {
      key,
      productId,
      variantId: variant.id,
      name: product.name,
      slug: product.slug,
      image: safeImage(variant.image || product.image),
      imageIsReference: isReferencePhoto(product, variant),
      imageFocus: variant.imageFocus,
      basePrice: variant.price,
      extraPrice: packaging.extraPrice,
      packagingLabel: packaging.label,
      colorName: variant.name,
      cardMessage,
      quantity,
      supplier: product.supplier,
    };
  }));
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) {
      return NextResponse.json(
        { error: "Vui lòng đăng nhập để xem đơn hàng." },
        { status: 401 }
      );
    }
    if (user.role === "supplier") {
      return NextResponse.json(
        { error: "Khu nhà cung cấp chỉ được xem báo cáo tổng hợp và sản phẩm của mình." },
        { status: 403 }
      );
    }

    const url = new URL(request.url);
    const rawLimit = Number(url.searchParams.get("limit") || 100);
    const rawOffset = Number(url.searchParams.get("offset") || 0);
    const limit = Math.max(
      1,
      Math.min(100, Number.isFinite(rawLimit) ? Math.floor(rawLimit) : 100)
    );
    const offset = Math.max(
      0,
      Math.min(100000, Number.isFinite(rawOffset) ? Math.floor(rawOffset) : 0)
    );
    const sorted = await listOrders({
      limit: user.role === "admin" ? limit : 1000,
      offset: user.role === "admin" ? offset : 0,
      userId: user.role === "customer" ? user.id : undefined,
    });
    if (user.role === "admin") {
      const [stats, visitorStats] = await Promise.all([
        getAdminOrderStats(),
        getVisitorStats(),
      ]);
      return NextResponse.json(
        {
          role: "admin",
          orders: sorted,
          stats: {
            ...stats,
            uniqueVisitors: visitorStats.uniqueVisitors,
            pageViews: visitorStats.pageViews,
          },
          hasMore: sorted.length === limit,
        },
        { status: 200, headers: { "Cache-Control": "private, no-store" } }
      );
    }

    let fulfillments = new Map<string, CustomerFulfillmentSummary[]>();
    try {
      fulfillments = await listCustomerFulfillmentSummaries(
        sorted.map((order) => order.orderCode)
      );
    } catch {
      // Keep order history available while the additive fulfillment migration is pending.
    }
    const customerOrders = sorted.map((order) => ({
      ...order,
      supplierFulfillments: fulfillments.get(order.orderCode) || [],
    }));
    return NextResponse.json(
      { role: "customer", orders: customerOrders, hasMore: false },
      { status: 200, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json(
      { error: "Không thể tải đơn hàng lúc này. Vui lòng thử lại." },
      { status: 503 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentSessionUser();
    const body = await request.json();
    const customerName = text(body.customerName, 120);
    const phone = normalizePhone(text(body.phone, 40));
    const email = text(body.email || user?.email, 254).toLowerCase();
    const address = text(body.address, 500);
    if (!customerName || !/^0[35789]\d{8}$/.test(phone) || !address) {
      return NextResponse.json(
        { error: "Vui lòng kiểm tra họ tên, số điện thoại và địa chỉ nhận hàng." },
        { status: 400 }
      );
    }

    const items = await validateItems(body.items);
    const subtotal = items.reduce(
      (sum, item) => sum + (item.basePrice + item.extraPrice) * item.quantity,
      0
    );
    const couponCode = text(body.couponCode, 40).toUpperCase();
    const coupon = couponCode ? COUPONS[couponCode] : undefined;
    if (couponCode && !coupon) {
      return NextResponse.json({ error: "Mã ưu đãi không hợp lệ." }, { status: 400 });
    }
    const discount =
      coupon?.type === "percent"
        ? Math.min(subtotal, Math.round((subtotal * coupon.value) / 100))
        : 0;
    const shippingFee = SITE_CONFIG.standardShippingFee;
    const total = Math.max(0, subtotal - discount + shippingFee);
    const merchandiseAfterDiscount = Math.max(0, subtotal - discount);
    const hasCustomBouquet = items.some((item) => item.productId === "custom-bouquet");
    const customMerchandise = items
      .filter((item) => item.productId === "custom-bouquet")
      .reduce(
        (sum, item) => sum + (item.basePrice + item.extraPrice) * item.quantity,
        0
      );
    const customDiscount =
      subtotal > 0 ? Math.round((discount * customMerchandise) / subtotal) : 0;
    const requestedPayment = text(body.paymentMethod, 40);
    if (hasCustomBouquet && !["deposit_vietqr", "vietqr"].includes(requestedPayment)) {
      return NextResponse.json(
        { error: "Bó đặt làm/tự mix cần thanh toán cọc qua VietQR trước khi xưởng nhận làm." },
        { status: 400 }
      );
    }
    if (!hasCustomBouquet && !["cod", "vietqr"].includes(requestedPayment)) {
      return NextResponse.json({ error: "Phương thức thanh toán không hợp lệ." }, { status: 400 });
    }

    const depositAmount = hasCustomBouquet
      ? Math.round(
          (Math.max(0, customMerchandise - customDiscount) *
            SITE_CONFIG.customBouquetDepositPercent) /
            100
        )
      : 0;
    const paymentDueNow =
      requestedPayment === "deposit_vietqr"
        ? depositAmount
        : requestedPayment === "vietqr"
          ? total
          : 0;
    const paymentDueOnDelivery = Math.max(0, total - paymentDueNow);
    const paymentMethod =
      requestedPayment === "deposit_vietqr"
        ? `Đặt cọc ${SITE_CONFIG.customBouquetDepositPercent}% qua VietQR, phần còn lại thanh toán khi nhận hàng`
        : requestedPayment === "vietqr"
          ? "Chuyển khoản toàn bộ qua VietQR"
          : "Tiền mặt khi nhận hàng (COD)";
    const paymentStatus =
      requestedPayment === "deposit_vietqr"
        ? "awaiting_deposit"
        : requestedPayment === "vietqr"
          ? "awaiting_transfer"
          : "cod_due";

    const now = new Date().toISOString();
    const idempotencyKey = text(body.idempotencyKey, 100) || crypto.randomUUID();
    const order: ServerOrder = {
      orderCode: `DX-${Date.now().toString().slice(-7)}-${crypto.randomBytes(2).toString("hex").toUpperCase()}`,
      idempotencyKey,
      userId: user?.id || "guest",
      userEmail: user?.email || email,
      status: "pending",
      paymentStatus,
      createdAt: now,
      updatedAt: now,
      customerName,
      phone,
      email,
      address,
      shippingMethod: "Giao tiêu chuẩn toàn quốc (2–4 ngày)",
      paymentMethod,
      isGiftHidePrice: Boolean(body.isGiftHidePrice),
      deliveryDate: text(body.deliveryDate, 500) || "Sớm nhất có thể",
      subtotal,
      discount,
      shippingFee,
      total,
      amountPaid: 0,
      depositRequired: hasCustomBouquet,
      depositAmount,
      paymentDueNow,
      paymentDueOnDelivery,
      platformCommission25: Math.round(merchandiseAfterDiscount * 0.25),
      supplierPayout75:
        merchandiseAfterDiscount - Math.round(merchandiseAfterDiscount * 0.25),
      adminNote: "",
      items,
    };

    const savedOrder = await createOrder(order);
    try {
      await ensureSupplierFulfillmentsForOrder(savedOrder);
    } catch {
      // The order itself is already saved. The migration backfills missing fulfillment rows.
    }
    if (user) {
      try {
        await updateUserAddress(user.id, address);
      } catch {
        // The confirmed order is already stored; profile sync must not invalidate it.
      }
    }
    return NextResponse.json(
      { order: savedOrder },
      { status: 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const storageUnavailable =
      /cơ sở dữ liệu|cấu hình|máy chủ|tài khoản quản trị|khóa phiên|xác nhận lưu đơn hàng|duplicate key|unique constraint|fetch failed/i.test(
        message
      );
    if (message && !storageUnavailable) {
      return NextResponse.json({ error: message }, { status: 400 });
    }
    return NextResponse.json(
      { error: "Chưa thể lưu đơn hàng an toàn lúc này. Vui lòng thử lại sau ít phút." },
      { status: 503 }
    );
  }
}
