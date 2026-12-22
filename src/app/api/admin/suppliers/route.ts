import crypto from "crypto";
import { NextResponse } from "next/server";
import {
  IdentityConflictError,
  StoredUser,
  createUser,
  getCurrentSessionUser,
  getUserSupplierIds,
  hashPassword,
  listUsers,
  normalizePhone,
  toSafeUser,
} from "@/lib/serverStore";
import { isShopSupplierId } from "@/lib/shopSuppliers";

export async function GET() {
  try {
    const user = await getCurrentSessionUser();
    if (!user) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
    if (user.role !== "admin") {
      return NextResponse.json({ error: "Chỉ Admin được quản lý tài khoản nhà cung cấp." }, { status: 403 });
    }
    const accounts = (await listUsers())
      .filter((account) => account.role === "supplier")
      .map((account) => ({
        id: account.id,
        supplierIds: getUserSupplierIds(account),
        name: account.name,
        email: account.email,
        phone: account.phone,
        createdAt: account.createdAt,
      }));
    return NextResponse.json(
      { accounts },
      { headers: { "Cache-Control": "private, no-store" } }
    );
  } catch {
    return NextResponse.json({ error: "Không thể tải tài khoản nhà cung cấp." }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const admin = await getCurrentSessionUser();
    if (!admin) return NextResponse.json({ error: "Vui lòng đăng nhập." }, { status: 401 });
    if (admin.role !== "admin") {
      return NextResponse.json({ error: "Chỉ Admin được tạo tài khoản nhà cung cấp." }, { status: 403 });
    }

    const body = await request.json();
    const rawSupplierIds: string[] = Array.isArray(body.supplierIds)
      ? body.supplierIds.map((value: unknown) => String(value).trim())
      : body.supplierId
        ? [String(body.supplierId).trim()]
        : [];
    const supplierIds = [...new Set(rawSupplierIds)];
    const name = String(body.name || "").trim().slice(0, 120);
    const email = String(body.email || "").trim().toLowerCase();
    const phone = normalizePhone(String(body.phone || ""));
    const password = String(body.password || "");
    if (supplierIds.length === 0 || supplierIds.some((supplierId) => !isShopSupplierId(supplierId))) {
      return NextResponse.json({ error: "Hãy chọn ít nhất một shop hợp lệ." }, { status: 400 });
    }
    if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ error: "Hãy nhập tên người phụ trách và email hợp lệ." }, { status: 400 });
    }
    if (phone && !/^0[35789]\d{8}$/.test(phone)) {
      return NextResponse.json({ error: "Số điện thoại Việt Nam cần đủ 10 chữ số." }, { status: 400 });
    }
    if (password.length < 10) {
      return NextResponse.json({ error: "Mật khẩu tạm cần tối thiểu 10 ký tự." }, { status: 400 });
    }
    const { salt, hash } = hashPassword(password);
    const supplierUser: StoredUser = {
      id: `usr_supplier_${crypto.randomBytes(9).toString("hex")}`,
      email,
      username: `ncc-${crypto.randomBytes(4).toString("hex")}`,
      name,
      phone,
      address: "",
      role: "supplier",
      supplierId: supplierIds.length === 1 ? supplierIds[0] : null,
      supplierIds,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    const savedUser = await createUser(supplierUser);
    return NextResponse.json(
      { account: toSafeUser(savedUser) },
      { status: 201, headers: { "Cache-Control": "private, no-store" } }
    );
  } catch (error) {
    if (error instanceof IdentityConflictError) {
      return NextResponse.json({ error: "Email hoặc số điện thoại đã có tài khoản." }, { status: 409 });
    }
    return NextResponse.json({ error: "Không thể tạo tài khoản lúc này. Kiểm tra cấu hình cơ sở dữ liệu." }, { status: 503 });
  }
}
