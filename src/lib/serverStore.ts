import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { cookies } from "next/headers";
import { PRODUCTS } from "@/data/catalog";

export type UserRole = "admin" | "customer";

export type OrderStatus =
  | "pending"
  | "crafting"
  | "shipping"
  | "completed"
  | "cancelled";

export interface StoredUser {
  id: string;
  email: string;
  username: string;
  name: string;
  phone: string;
  address: string;
  role: UserRole;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  email: string;
  username: string;
  name: string;
  phone: string;
  address: string;
  role: UserRole;
}

export interface ServerOrderItem {
  key: string;
  productId: string;
  name: string;
  slug: string;
  image: string;
  basePrice: number;
  extraPrice: number;
  packagingLabel: string;
  colorName: string;
  cardMessage: string;
  quantity: number;
  supplier: string;
}

export interface ServerOrder {
  orderCode: string;
  userId: string;
  userEmail: string;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  customerName: string;
  phone: string;
  email: string;
  address: string;
  shippingMethod: string;
  paymentMethod: string;
  isGiftHidePrice: boolean;
  deliveryDate: string;
  subtotal: number;
  discount: number;
  shippingFee: number;
  total: number;
  platformCommission25: number;
  supplierPayout75: number;
  adminNote: string;
  items: ServerOrderItem[];
}

interface DecoreXDatabase {
  users: StoredUser[];
  orders: ServerOrder[];
}

export const SESSION_COOKIE_NAME = "decorex_session";
const IS_SERVERLESS_ENV = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const DB_DIR = IS_SERVERLESS_ENV
  ? path.join(os.tmpdir(), "decorex-data-store")
  : path.join(process.cwd(), "data-store");
const DB_FILE = path.join(DB_DIR, "decorex-db.json");
let memoryFallbackDb: DecoreXDatabase | null = null;
const SESSION_SECRET =
  process.env.DECOREX_SESSION_SECRET ||
  "decorex_local_rbac_hmac_secret_2026_v1";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; colorClass: string }
> = {
  pending: {
    label: "Chờ xác nhận",
    colorClass: "bg-[#FEF3C7] text-[#92400E] border-[#FCD34D]",
  },
  crafting: {
    label: "Đang móc & gói",
    colorClass: "bg-[#F2EBF5] text-[#4A193C] border-[#D8C2DF]",
  },
  shipping: {
    label: "Đang giao hàng",
    colorClass: "bg-[#E0F2FE] text-[#075985] border-[#7DD3FC]",
  },
  completed: {
    label: "Hoàn thành",
    colorClass: "bg-[#DCFCE7] text-[#166534] border-[#86EFAC]",
  },
  cancelled: {
    label: "Đã hủy",
    colorClass: "bg-[#FEE2E2] text-[#991B1B] border-[#FCA5A5]",
  },
};

export function hashPassword(password: string, existingSalt?: string) {
  const salt = existingSalt || crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return { salt, hash: derived };
}

export function verifyPassword(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, "hex");
  const b = Buffer.from(expectedHash, "hex");
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function toSafeUser(u: StoredUser): SafeUser {
  return {
    id: u.id,
    email: u.email,
    username: u.username,
    name: u.name,
    phone: u.phone,
    address: u.address,
    role: u.role,
  };
}

function buildSeedDatabase(): DecoreXDatabase {
  const adminPw = hashPassword("Admin@2026");
  const customerPw = hashPassword("Customer@2026");
  const nowIso = new Date().toISOString();

  const sampleProduct =
    PRODUCTS.find((p) => p.code === "DX-LND-003") || PRODUCTS[0];

  const sampleSubtotal = sampleProduct ? sampleProduct.price * 2 : 150000;
  const sampleShipping = 25000;
  const sampleTotal = sampleSubtotal + sampleShipping;

  return {
    users: [
      {
        id: "usr_admin_decorex",
        email: "admin@decorex.vn",
        username: "admin",
        name: "Quản trị DecoreX",
        phone: "0938 682 419",
        address: "42/8 Nguyễn Văn Đậu, Quận Bình Thạnh, TP. Hồ Chí Minh",
        role: "admin",
        passwordSalt: adminPw.salt,
        passwordHash: adminPw.hash,
        createdAt: nowIso,
      },
      {
        id: "usr_customer_decorex",
        email: "khachhang@decorex.vn",
        username: "customer",
        name: "Nguyễn Minh Anh",
        phone: "0912 345 678",
        address: "125 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh",
        role: "customer",
        passwordSalt: customerPw.salt,
        passwordHash: customerPw.hash,
        createdAt: nowIso,
      },
    ],
    orders: [
      {
        orderCode: "DX-26001",
        userId: "usr_customer_decorex",
        userEmail: "khachhang@decorex.vn",
        status: "crafting",
        createdAt: new Date(Date.now() - 3600 * 1000 * 5).toISOString(),
        updatedAt: nowIso,
        customerName: "Nguyễn Minh Anh",
        phone: "0912 345 678",
        email: "khachhang@decorex.vn",
        address: "125 Điện Biên Phủ, Bình Thạnh, TP. Hồ Chí Minh",
        shippingMethod: "Giao tiêu chuẩn toàn quốc (2–4 ngày)",
        paymentMethod: "Thanh toán khi nhận hàng (COD)",
        isGiftHidePrice: true,
        deliveryDate: "Giao trong tuần này",
        subtotal: sampleSubtotal,
        discount: 0,
        shippingFee: sampleShipping,
        total: sampleTotal,
        platformCommission25: Math.round(sampleSubtotal * 0.25),
        supplierPayout75: sampleSubtotal - Math.round(sampleSubtotal * 0.25),
        adminNote: "Đã xác nhận màu hồng pastel, xưởng đang móc hoàn thiện.",
        items: [
          {
            key: `seed_${sampleProduct?.id || "tulip"}`,
            productId: sampleProduct?.id || "lnd-40221330672",
            name:
              sampleProduct?.name ||
              "Bó tulip len phối hai cành hoa năm cánh",
            slug:
              sampleProduct?.slug ||
              "bo-tulip-len-phoi-hai-canh-hoa-nam-canh",
            image: sampleProduct?.cardImage || sampleProduct?.image || "",
            basePrice: sampleProduct?.price || 75000,
            extraPrice: 0,
            packagingLabel: "Gói giấy mỹ thuật DecoreX + thiệp viết tay",
            colorName: sampleProduct?.variants?.[0]?.name || "Hồng pastel",
            cardMessage: "Chúc mừng sinh nhật thật rực rỡ nhé!",
            quantity: 2,
            supplier: sampleProduct?.supplier || "Len Handmade ND",
          },
        ],
      },
    ],
  };
}

export function readDb(): DecoreXDatabase {
  try {
    if (!fs.existsSync(DB_FILE)) {
      fs.mkdirSync(DB_DIR, { recursive: true });
      const seed = memoryFallbackDb || buildSeedDatabase();
      fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), "utf-8");
      memoryFallbackDb = seed;
      return seed;
    }
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    const parsed = JSON.parse(raw) as DecoreXDatabase;
    if (!Array.isArray(parsed.users) || !Array.isArray(parsed.orders)) {
      throw new Error("Invalid DB schema");
    }
    memoryFallbackDb = parsed;
    return parsed;
  } catch {
    const seed = memoryFallbackDb || buildSeedDatabase();
    memoryFallbackDb = seed;
    try {
      fs.mkdirSync(DB_DIR, { recursive: true });
      fs.writeFileSync(DB_FILE, JSON.stringify(seed, null, 2), "utf-8");
    } catch {
      // Read-only filesystem fallback: keep database in memory cleanly
    }
    return seed;
  }
}

export function writeDb(db: DecoreXDatabase): void {
  memoryFallbackDb = db;
  try {
    fs.mkdirSync(DB_DIR, { recursive: true });
    const tmpFile = `${DB_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmpFile, JSON.stringify(db, null, 2), "utf-8");
    fs.renameSync(tmpFile, DB_FILE);
  } catch {
    // Keep updated state in memory if filesystem is non-writable
  }
}

interface SessionPayload {
  uid: string;
  role: UserRole;
  exp: number;
}

export function createSessionToken(user: SafeUser): string {
  const payload: SessionPayload = {
    uid: user.id,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString(
    "base64url"
  );
  const sig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, sig] = token.split(".");
  if (!encoded || !sig) return null;
  const expectedSig = crypto
    .createHmac("sha256", SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expectedSig);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf-8")
    ) as SessionPayload;
    if (!payload.uid || !payload.role || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export async function getCurrentSessionUser(): Promise<SafeUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const verified = verifySessionToken(token);
  if (!verified) return null;
  const db = readDb();
  const found = db.users.find((u) => u.id === verified.uid);
  if (!found) return null;
  return toSafeUser(found);
}

export function resolveSupplierForProduct(productId: string): string {
  if (productId === "custom-bouquet") return "Xưởng Tự Mix DecoreX";
  const match = PRODUCTS.find((p) => p.id === productId);
  return match?.supplier || "Len Handmade ND";
}
