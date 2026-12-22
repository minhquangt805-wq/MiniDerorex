import crypto from "crypto";
import { NextResponse } from "next/server";
import { CATEGORIES, Product } from "@/data/catalog";
import { addSupplierProduct, getCurrentSessionUser, getUserSupplierIds } from "@/lib/serverStore";
import { isShopSupplierId } from "@/lib/shopSuppliers";

function text(value: unknown, maxLength: number) {
  return String(value || "").trim().slice(0, maxLength);
}

function slugify(value: string) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
    const supplierIds = getUserSupplierIds(user);
    if (user.role !== "supplier" || supplierIds.length === 0) {
      return NextResponse.json({ error: "Tài khoản này không có quyền nhà cung cấp." }, { status: 403 });
    }
    const body = await request.json();
    const supplierId = text(body.supplierId || (supplierIds.length === 1 ? supplierIds[0] : ""), 120);
    if (!isShopSupplierId(supplierId) || !supplierIds.includes(supplierId)) {
      return NextResponse.json({ error: "Chọn shop thuộc quyền quản lý của tài khoản." }, { status: 403 });
    }
    const name = text(body.name, 120);
    const categoryId = text(body.categoryId, 40);
    const description = text(body.description, 1000);
    const image = text(body.image, 1000);
    const price = Number(body.price);
    const stock = Number(body.stock);
    const validImage =
      image.startsWith("/images/") ||
      (() => {
        try {
          const url = new URL(image);
          return url.protocol === "https:" && !url.username && !url.password;
        } catch {
          return false;
        }
      })();
    if (name.length < 2 || !CATEGORIES.some((category) => category.id === categoryId)) {
      return NextResponse.json({ error: "Nhập tên và danh mục sản phẩm hợp lệ." }, { status: 400 });
    }
    if (!Number.isSafeInteger(price) || price < 1000 || price > 20000000) {
      return NextResponse.json({ error: "Giá sản phẩm phải từ 1.000đ đến 20.000.000đ." }, { status: 400 });
    }
    if (!Number.isSafeInteger(stock) || stock < 0 || stock > 100000) {
      return NextResponse.json({ error: "Số lượng tồn kho không hợp lệ." }, { status: 400 });
    }
    if (!validImage) {
      return NextResponse.json({ error: "Dán ảnh HTTPS hoặc chọn đường dẫn ảnh trong /images/." }, { status: 400 });
    }

    const suffix = crypto.randomBytes(4).toString("hex");
    const slug = `${slugify(name).slice(0, 72) || "san-pham"}-${suffix}`;
    const product: Product = {
      id: `supplier-${crypto.randomBytes(9).toString("hex")}`,
      code: `NCC-${suffix.toUpperCase()}`,
      name,
      slug,
      categoryId,
      supplier: supplierId,
      price,
      maxPrice: price,
      originalPrice: null,
      badge: null,
      rating: 0,
      reviewCount: 0,
      soldCount: 0,
      colors: [],
      sizeGroup: "bo-vua",
      sizeLabel: "Theo mô tả sản phẩm",
      occasions: [],
      inStock: stock > 0,
      totalStock: stock,
      hasRealImage: true,
      leadTimeNote: "Sản phẩm từ nhà cung cấp DecoreX",
      image,
      cardImage: image,
      gallery: [image],
      shortDescription: description || name,
      material: "Theo thông tin nhà cung cấp",
      careTips: [],
      variants: [{ id: `variant-${suffix}`, name: "Mẫu tiêu chuẩn", price, stock }],
      packagingOptions: [{ label: "Sản phẩm tiêu chuẩn", extraPrice: 0 }],
    };

    await addSupplierProduct(supplierId, product);
    return NextResponse.json({ product }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Không thể lưu sản phẩm. Hãy kiểm tra kết nối cơ sở dữ liệu." }, { status: 503 });
  }
}
