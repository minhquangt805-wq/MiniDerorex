import crypto from "crypto";
import fs from "fs";
import os from "os";
import path from "path";
import { cookies } from "next/headers";
import { Product, PRODUCTS } from "@/data/catalog";
import { isShopSupplierId, type ShopSupplierId } from "@/lib/shopSuppliers";

export type UserRole = "admin" | "customer" | "supplier";

export type OrderStatus =
  | "pending"
  | "crafting"
  | "shipping"
  | "completed"
  | "cancelled";

export type PaymentStatus =
  | "awaiting_deposit"
  | "awaiting_transfer"
  | "cod_due"
  | "partially_paid"
  | "paid";

export type SupplierFulfillmentStatus =
  | "pending"
  | "accepted"
  | "preparing"
  | "shipping"
  | "delivered";

export interface SupplierFulfillmentEvent {
  status: SupplierFulfillmentStatus;
  at: string;
  label: string;
}

export interface SupplierFulfillment {
  orderCode: string;
  supplierId: string;
  status: SupplierFulfillmentStatus;
  estimatedDeliveryAt: string;
  carrier: string;
  trackingNumber: string;
  events: SupplierFulfillmentEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface CustomerFulfillmentSummary {
  supplierId: string;
  status: SupplierFulfillmentStatus;
  estimatedDeliveryAt: string;
  carrier: string;
  trackingNumber: string;
  events: SupplierFulfillmentEvent[];
}

export interface SupplierOrderItemView {
  variantId?: string;
  key: string;
  name: string;
  image: string;
  imageIsReference?: boolean;
  imageFocus?: number[];
  quantity: number;
  colorName: string;
  packagingLabel: string;
  cardMessage: string;
  lineTotal: number;
}

export interface SupplierOrderView {
  orderCode: string;
  createdAt: string;
  orderStatus: OrderStatus;
  customerName: string;
  phone: string;
  address: string;
  customerNote: string;
  paymentMethod: string;
  prepaymentAmount: number;
  prepaymentReceived: number;
  prepaymentConfirmed: boolean;
  items: SupplierOrderItemView[];
  fulfillment: SupplierFulfillment;
}

export interface StoredUser {
  id: string;
  email: string;
  username: string;
  name: string;
  phone: string;
  address: string;
  role: UserRole;
  supplierId?: string | null;
  supplierIds?: string[];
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
  supplierId?: string | null;
  supplierIds?: string[];
}

export interface CustomBouquetSelection {
  paperId: string;
  stems: Array<{ id: string; quantity: number }>;
  addonIds: string[];
}

export interface ServerOrderItem {
  key: string;
  productId: string;
  variantId?: string;
  name: string;
  slug: string;
  image: string;
  imageIsReference?: boolean;
  imageFocus?: number[];
  basePrice: number;
  extraPrice: number;
  packagingLabel: string;
  colorName: string;
  cardMessage: string;
  quantity: number;
  supplier: string;
  customBouquet?: CustomBouquetSelection;
}

export interface ServerOrder {
  orderCode: string;
  idempotencyKey: string;
  userId: string;
  userEmail: string;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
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
  amountPaid: number;
  depositRequired: boolean;
  depositAmount: number;
  paymentDueNow: number;
  paymentDueOnDelivery: number;
  platformCommission25: number;
  supplierPayout75: number;
  adminNote: string;
  items: ServerOrderItem[];
  supplierFulfillments?: CustomerFulfillmentSummary[];
}

interface VisitorCounter {
  visitorHash: string;
  firstSeenAt: string;
  lastSeenAt: string;
  lastPath: string;
  pageViews: number;
}

interface DecoreXDatabase {
  users: StoredUser[];
  orders: ServerOrder[];
  visitors: VisitorCounter[];
  supplierInventory: SupplierInventoryRecord[];
  supplierFulfillments: SupplierFulfillment[];
}

interface SupplierInventoryRecord {
  productId: string;
  supplierId: string;
  inStock: boolean;
  isPublished: boolean;
  productData: Product | null;
  updatedAt: string;
}

export interface SupplierSalesSummary {
  totalRevenue: number;
  totalOrders: number;
  totalUnits: number;
  products: Array<{
    productId: string;
    name: string;
    units: number;
    revenue: number;
  }>;
}

function isTestOrder(order: ServerOrder) {
  const searchable = `${order.customerName} ${order.address} ${order.adminNote}`
    .normalize("NFKC")
    .toLocaleUpperCase("vi-VN");
  return ["ĐƠN KIỂM TRA TEST", "TEST HỆ THỐNG", "ĐỊA CHỈ KIỂM THỬ", "KHÔNG GIAO HÀNG"]
    .some((marker) => searchable.includes(marker));
}

export interface VisitorStats {
  uniqueVisitors: number;
  pageViews: number;
}

export const SESSION_COOKIE_NAME = "decorex_session";
const IS_SERVERLESS_ENV = Boolean(
  process.env.VERCEL || process.env.NETLIFY || process.env.AWS_LAMBDA_FUNCTION_NAME
);
// An opt-in isolated database is allowed only when running a local production-build smoke test.
// Hosted/serverless production never falls back to local files.
const LOCAL_BUILD_TEST = !IS_SERVERLESS_ENV && process.env.DECOREX_LOCAL_TEST_MODE === "1" && Boolean(process.env.DECOREX_LOCAL_DB_DIR);
const REQUIRES_REMOTE_DB = IS_SERVERLESS_ENV || (process.env.NODE_ENV === "production" && !LOCAL_BUILD_TEST);
const DB_DIR = IS_SERVERLESS_ENV
  ? path.join(os.tmpdir(), "decorex-data-store")
  : path.resolve(process.env.DECOREX_LOCAL_DB_DIR || path.join(process.cwd(), "data-store"));
const DB_FILE = path.join(DB_DIR, "decorex-db.json");
const LOCAL_SESSION_SECRET = "decorex_local_session_secret_only_for_development";
let mutationQueue: Promise<void> = Promise.resolve();
let adminSetupPromise: Promise<void> | null = null;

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

export class IdentityConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "IdentityConflictError";
  }
}

function supabaseConfig() {
  const url = process.env.SUPABASE_URL?.replace(/\/$/, "");
  const key =
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) return null;
  return { url, key };
}

function hasSupabaseConfig() {
  const config = supabaseConfig();
  if (config) return config;
  if (REQUIRES_REMOTE_DB) {
    throw new Error(
      "Cơ sở dữ liệu chưa được cấu hình. Hãy thêm SUPABASE_URL và SUPABASE_SECRET_KEY trên máy chủ."
    );
  }
  return null;
}

async function supabaseRequest<T>(
  resource: string,
  init: RequestInit = {}
): Promise<T> {
  const config = supabaseConfig();
  if (!config) {
    throw new Error("Thiếu cấu hình cơ sở dữ liệu Supabase phía máy chủ.");
  }
  const credentials: Record<string, string> = {
    apikey: config.key,
    "Content-Type": "application/json",
    ...(config.key.startsWith("sb_secret_")
      ? {}
      : { Authorization: `Bearer ${config.key}` }),
  };
  const response = await fetch(`${config.url}/rest/v1/${resource}`, {
    ...init,
    cache: "no-store",
    headers: { ...credentials, ...init.headers },
  });
  const raw = await response.text();
  let payload: unknown = null;
  try {
    payload = raw ? JSON.parse(raw) : null;
  } catch {
    payload = raw;
  }
  if (!response.ok) {
    const detail =
      typeof payload === "object" && payload && "message" in payload
        ? String((payload as { message: unknown }).message)
        : `HTTP ${response.status}`;
    if (response.status === 409 || /duplicate key|unique constraint/i.test(detail)) {
      throw new IdentityConflictError(detail);
    }
    throw new Error(`Lỗi cơ sở dữ liệu: ${detail}`);
  }
  return payload as T;
}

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
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

export function normalizePhone(value: string) {
  return value.replace(/\D/g, "");
}

export function toSafeUser(user: StoredUser): SafeUser {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    name: user.name,
    phone: user.phone,
    address: user.address,
    role: user.role,
    supplierId: user.supplierId || null,
    supplierIds: getUserSupplierIds(user),
  };
}

export function getUserSupplierIds(user: Pick<StoredUser, "supplierId" | "supplierIds">): ShopSupplierId[] {
  const candidates = user.supplierIds?.length
    ? user.supplierIds
    : user.supplierId
      ? [user.supplierId]
      : [];
  return [...new Set(candidates.filter((supplierId): supplierId is ShopSupplierId => isShopSupplierId(supplierId)))];
}

function emptyDatabase(): DecoreXDatabase {
  return {
    users: [],
    orders: [],
    visitors: [],
    supplierInventory: [],
    supplierFulfillments: [],
  };
}

function readLocalDb(): DecoreXDatabase {
  if (REQUIRES_REMOTE_DB || supabaseConfig()) {
    throw new Error("Không được dùng tệp cục bộ làm cơ sở dữ liệu sản xuất.");
  }
  if (!fs.existsSync(DB_FILE)) {
    fs.mkdirSync(DB_DIR, { recursive: true });
    fs.writeFileSync(DB_FILE, JSON.stringify(emptyDatabase(), null, 2), "utf-8");
  }
  const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf-8")) as Partial<DecoreXDatabase>;
  if (!Array.isArray(parsed.users) || !Array.isArray(parsed.orders)) {
    throw new Error("Tệp dữ liệu cửa hàng không đúng định dạng.");
  }
  return {
    users: parsed.users,
    orders: parsed.orders.map((order) => {
      const legacy = order as ServerOrder;
      return {
        ...legacy,
        idempotencyKey: legacy.idempotencyKey || `legacy_${legacy.orderCode}`,
        paymentStatus: legacy.paymentStatus || "cod_due",
        amountPaid:
          Number.isFinite(legacy.amountPaid)
            ? legacy.amountPaid
            : legacy.paymentStatus === "paid"
              ? legacy.total || 0
              : 0,
        depositRequired: legacy.depositRequired || false,
        depositAmount: legacy.depositAmount || 0,
        paymentDueNow: legacy.paymentDueNow || 0,
        paymentDueOnDelivery:
          legacy.paymentDueOnDelivery ?? legacy.total ?? 0,
      };
    }),
    visitors: Array.isArray(parsed.visitors) ? parsed.visitors : [],
    supplierInventory: Array.isArray(parsed.supplierInventory)
      ? parsed.supplierInventory
      : [],
    supplierFulfillments: Array.isArray(parsed.supplierFulfillments)
      ? parsed.supplierFulfillments
      : [],
  };
}

function writeLocalDb(db: DecoreXDatabase) {
  fs.mkdirSync(DB_DIR, { recursive: true });
  const tmpFile = `${DB_FILE}.${process.pid}.${crypto.randomBytes(6).toString("hex")}.tmp`;
  fs.writeFileSync(tmpFile, JSON.stringify(db), "utf-8");
  fs.renameSync(tmpFile, DB_FILE);
}

async function mutateLocal<T>(mutator: (db: DecoreXDatabase) => T): Promise<T> {
  const operation = mutationQueue.then(() => {
    const db = readLocalDb();
    const result = mutator(db);
    writeLocalDb(db);
    return result;
  });
  mutationQueue = operation.then(
    () => undefined,
    () => undefined
  );
  return operation;
}

function userFromRow(row: Record<string, unknown>): StoredUser {
  const role = row.role === "admin" || row.role === "supplier" ? row.role : "customer";
  return {
    id: String(row.id),
    email: String(row.email || ""),
    username: String(row.username || ""),
    name: String(row.name || ""),
    phone: String(row.phone || ""),
    address: String(row.address || ""),
    role,
    supplierId: String(row.supplier_id || "") || null,
    supplierIds: Array.isArray(row.supplier_ids)
      ? row.supplier_ids.map(String).filter(isShopSupplierId)
      : [],
    passwordSalt: String(row.password_salt || ""),
    passwordHash: String(row.password_hash || ""),
    createdAt: String(row.created_at || new Date().toISOString()),
  };
}

function userToRow(user: StoredUser) {
  return {
    id: user.id,
    email: user.email.toLowerCase(),
    username: user.username,
    name: user.name,
    phone: normalizePhone(user.phone) || null,
    address: user.address,
    role: user.role,
    supplier_id: user.supplierIds && user.supplierIds.length > 1
      ? user.supplierId || null
      : user.supplierId || user.supplierIds?.[0] || null,
    supplier_ids: getUserSupplierIds(user),
    password_salt: user.passwordSalt,
    password_hash: user.passwordHash,
    created_at: user.createdAt,
  };
}

function supplierInventoryFromRow(row: Record<string, unknown>): SupplierInventoryRecord {
  const rawProduct = row.product_data;
  const productData =
    rawProduct && typeof rawProduct === "object" &&
    typeof (rawProduct as Record<string, unknown>).id === "string" &&
    typeof (rawProduct as Record<string, unknown>).name === "string"
      ? (rawProduct as Product)
      : null;
  return {
    productId: String(row.product_id || ""),
    supplierId: String(row.supplier_id || ""),
    inStock: row.in_stock !== false,
    isPublished: row.is_published !== false,
    productData,
    updatedAt: String(row.updated_at || ""),
  };
}

function supplierInventoryToRow(record: SupplierInventoryRecord) {
  return {
    product_id: record.productId,
    supplier_id: record.supplierId,
    in_stock: record.inStock,
    is_published: record.isPublished,
    product_data: record.productData,
    updated_at: record.updatedAt || new Date().toISOString(),
  };
}

function applySupplierAvailability(
  product: Product,
  record: SupplierInventoryRecord | undefined
): Product {
  if (!record) return product;
  return {
    ...product,
    inStock: record.inStock,
    totalStock: record.inStock ? product.totalStock : 0,
  };
}

function orderFromRow(row: Record<string, unknown>): ServerOrder {
  return {
    orderCode: String(row.order_code),
    idempotencyKey: String(row.idempotency_key || ""),
    userId: String(row.user_id || "guest"),
    userEmail: String(row.user_email || ""),
    status: (row.status as OrderStatus) || "pending",
    paymentStatus: (row.payment_status as PaymentStatus) || "cod_due",
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    customerName: String(row.customer_name || ""),
    phone: String(row.phone || ""),
    email: String(row.email || ""),
    address: String(row.address || ""),
    shippingMethod: String(row.shipping_method || ""),
    paymentMethod: String(row.payment_method || ""),
    isGiftHidePrice: Boolean(row.is_gift_hide_price),
    deliveryDate: String(row.delivery_date || ""),
    subtotal: Number(row.subtotal || 0),
    discount: Number(row.discount || 0),
    shippingFee: Number(row.shipping_fee || 0),
    total: Number(row.total || 0),
    amountPaid:
      Number.isFinite(Number(row.amount_paid))
        ? Number(row.amount_paid)
        : row.payment_status === "paid"
          ? Number(row.total || 0)
          : 0,
    depositRequired: Boolean(row.deposit_required),
    depositAmount: Number(row.deposit_amount || 0),
    paymentDueNow: Number(row.payment_due_now || 0),
    paymentDueOnDelivery: Number(row.payment_due_on_delivery || 0),
    platformCommission25: Number(row.platform_commission_25 || 0),
    supplierPayout75: Number(row.supplier_payout_75 || 0),
    adminNote: String(row.admin_note || ""),
    items: Array.isArray(row.items) ? (row.items as ServerOrderItem[]) : [],
  };
}

function orderToRow(order: ServerOrder) {
  return {
    order_code: order.orderCode,
    idempotency_key: order.idempotencyKey,
    user_id: order.userId,
    user_email: order.userEmail,
    status: order.status,
    payment_status: order.paymentStatus,
    created_at: order.createdAt,
    updated_at: order.updatedAt,
    customer_name: order.customerName,
    phone: order.phone,
    email: order.email,
    address: order.address,
    shipping_method: order.shippingMethod,
    payment_method: order.paymentMethod,
    is_gift_hide_price: order.isGiftHidePrice,
    delivery_date: order.deliveryDate,
    subtotal: order.subtotal,
    discount: order.discount,
    shipping_fee: order.shippingFee,
    total: order.total,
    amount_paid: order.amountPaid,
    deposit_required: order.depositRequired,
    deposit_amount: order.depositAmount,
    payment_due_now: order.paymentDueNow,
    payment_due_on_delivery: order.paymentDueOnDelivery,
    platform_commission_25: order.platformCommission25,
    supplier_payout_75: order.supplierPayout75,
    admin_note: order.adminNote,
    items: order.items,
  };
}

function fulfillmentFromRow(row: Record<string, unknown>): SupplierFulfillment {
  const validStatuses: SupplierFulfillmentStatus[] = [
    "pending",
    "accepted",
    "preparing",
    "shipping",
    "delivered",
  ];
  const rawStatus = String(row.status || "pending");
  const rawEvents = Array.isArray(row.events) ? row.events : [];
  return {
    orderCode: String(row.order_code || ""),
    supplierId: String(row.supplier_id || ""),
    status: validStatuses.includes(rawStatus as SupplierFulfillmentStatus)
      ? (rawStatus as SupplierFulfillmentStatus)
      : "pending",
    estimatedDeliveryAt: String(row.estimated_delivery_at || ""),
    carrier: String(row.carrier || ""),
    trackingNumber: String(row.tracking_number || ""),
    events: rawEvents.flatMap((event) => {
      if (!event || typeof event !== "object") return [];
      const item = event as Record<string, unknown>;
      if (!validStatuses.includes(String(item.status) as SupplierFulfillmentStatus)) return [];
      return [{
        status: String(item.status) as SupplierFulfillmentStatus,
        at: String(item.at || ""),
        label: String(item.label || "Cập nhật trạng thái"),
      }];
    }),
    createdAt: String(row.created_at || ""),
    updatedAt: String(row.updated_at || ""),
  };
}

function fulfillmentToRow(record: SupplierFulfillment) {
  return {
    order_code: record.orderCode,
    supplier_id: record.supplierId,
    status: record.status,
    estimated_delivery_at: record.estimatedDeliveryAt || null,
    carrier: record.carrier,
    tracking_number: record.trackingNumber,
    events: record.events,
    created_at: record.createdAt,
    updated_at: record.updatedAt,
  };
}

async function runAdminSetup() {
  const phone = normalizePhone(process.env.DECOREX_ADMIN_PHONE || "");
  const salt = process.env.DECOREX_ADMIN_PASSWORD_SALT || "";
  const passwordHash = process.env.DECOREX_ADMIN_PASSWORD_HASH || "";
  if (!phone || !salt || !passwordHash) {
    if (REQUIRES_REMOTE_DB) {
      throw new Error("Thiếu cấu hình tài khoản quản trị trên máy chủ.");
    }
    return;
  }

  const adminEmail = (process.env.DECOREX_ADMIN_EMAIL || "admin@decorex.invalid")
    .trim()
    .toLowerCase();
  const configuredName = process.env.DECOREX_ADMIN_NAME || "Quản trị DecoreX";
  const now = new Date().toISOString();

  if (hasSupabaseConfig()) {
    const phoneRows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_users?select=*&phone=eq.${encodeURIComponent(phone)}&limit=1`
    );
    const emailRows = phoneRows.length
      ? []
      : await supabaseRequest<Record<string, unknown>[]>(
          `decorex_users?select=*&email=eq.${encodeURIComponent(adminEmail)}&limit=1`
        );
    const existingRow = phoneRows[0] || emailRows[0];
    if (existingRow) {
      const existing = userFromRow(existingRow);
      if (
        existing.role === "admin" &&
        normalizePhone(existing.phone) === phone &&
        existing.username === "admin" &&
        existing.passwordSalt === salt &&
        existing.passwordHash === passwordHash
      ) {
        return;
      }
      await supabaseRequest<unknown>(
        `decorex_users?id=eq.${encodeURIComponent(existing.id)}`,
        {
          method: "PATCH",
          headers: { Prefer: "return=minimal" },
          body: JSON.stringify({
            role: "admin",
            phone,
            username: "admin",
            password_salt: salt,
            password_hash: passwordHash,
            name: existing.name || configuredName,
          }),
        }
      );
      return;
    }

    await supabaseRequest<unknown>("decorex_users", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({
        id: "usr_admin_decorex",
        email: adminEmail,
        username: "admin",
        name: configuredName,
        phone,
        address: "",
        role: "admin",
        password_salt: salt,
        password_hash: passwordHash,
        created_at: now,
      }),
    });
    return;
  }

  await mutateLocal((db) => {
    const existing = db.users.find((user) => normalizePhone(user.phone) === phone);
    if (existing) {
      if (
        existing.role === "admin" &&
        existing.username === "admin" &&
        existing.passwordSalt === salt &&
        existing.passwordHash === passwordHash
      ) return;
      existing.phone = phone;
      existing.role = "admin";
      existing.username = "admin";
      existing.passwordSalt = salt;
      existing.passwordHash = passwordHash;
      if (!existing.name) existing.name = configuredName;
      return;
    }
    db.users.push({
      id: "usr_admin_decorex",
      email: adminEmail,
      username: "admin",
      name: configuredName,
      phone,
      address: "",
      role: "admin",
      passwordSalt: salt,
      passwordHash,
      createdAt: now,
    });
  });
}

async function ensureAdminAccount() {
  if (!adminSetupPromise) {
    adminSetupPromise = runAdminSetup().catch((error) => {
      adminSetupPromise = null;
      throw error;
    });
  }
  await adminSetupPromise;
}

export async function findUserByIdentifier(identifier: string) {
  const value = identifier.trim();
  const email = value.toLowerCase();
  const phone = normalizePhone(value);
  const looksLikePhone = /^0[35789]\d{8}$/.test(phone);

  const lookup = async () => {
    if (hasSupabaseConfig()) {
      let rows: Record<string, unknown>[] = [];
      if (email.includes("@")) {
        rows = await supabaseRequest(
          `decorex_users?select=*&email=eq.${encodeURIComponent(email)}&limit=1`
        );
      } else if (looksLikePhone) {
        rows = await supabaseRequest(
          `decorex_users?select=*&phone=eq.${encodeURIComponent(phone)}&limit=1`
        );
      }
      if (!rows.length && !email.includes("@")) {
        rows = await supabaseRequest(
          `decorex_users?select=*&username=eq.${encodeURIComponent(email)}&limit=1`
        );
      }
      return rows[0] ? userFromRow(rows[0]) : null;
    }

    const db = readLocalDb();
    return db.users.find((user) =>
      email.includes("@")
        ? user.email.toLowerCase() === email
        : looksLikePhone
          ? normalizePhone(user.phone) === phone
          : user.username.toLowerCase() === email
    ) || null;
  };

  let found = await lookup();
  const configuredAdminPhone = normalizePhone(process.env.DECOREX_ADMIN_PHONE || "");
  if (
    looksLikePhone &&
    configuredAdminPhone &&
    phone === configuredAdminPhone &&
    found?.role !== "admin"
  ) {
    await ensureAdminAccount();
    found = await lookup();
  }
  if (found?.role === "admin" && normalizePhone(value) !== normalizePhone(found.phone)) {
    return null;
  }
  return found;
}

export async function getUserById(id: string) {
  if (hasSupabaseConfig()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_users?select=*&id=eq.${encodeURIComponent(id)}&limit=1`
    );
    return rows[0] ? userFromRow(rows[0]) : null;
  }
  return readLocalDb().users.find((user) => user.id === id) || null;
}

export async function listUsers() {
  if (hasSupabaseConfig()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      "decorex_users?select=id,role,supplier_id,supplier_ids,name,email,phone,address,username,created_at&limit=5000"
    );
    return rows.map(userFromRow);
  }
  return readLocalDb().users;
}

export async function createUser(user: StoredUser) {
  if (hasSupabaseConfig()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>("decorex_users", {
      method: "POST",
      headers: { Prefer: "return=representation" },
      body: JSON.stringify(userToRow(user)),
    });
    if (!rows[0]) throw new Error("Không thể lưu tài khoản mới.");
    return userFromRow(rows[0]);
  }

  return mutateLocal((db) => {
    const phone = normalizePhone(user.phone);
    if (db.users.some((entry) => entry.email.toLowerCase() === user.email.toLowerCase())) {
      throw new IdentityConflictError("Email đã tồn tại.");
    }
    if (phone && db.users.some((entry) => normalizePhone(entry.phone) === phone)) {
      throw new IdentityConflictError("Số điện thoại đã tồn tại.");
    }
    db.users.push({ ...user, phone });
    return { ...user, phone };
  });
}

export async function updateUserAddress(userId: string, address: string) {
  const normalizedAddress = address.trim().slice(0, 500);
  if (hasSupabaseConfig()) {
    await supabaseRequest<unknown>(
      `decorex_users?id=eq.${encodeURIComponent(userId)}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ address: normalizedAddress }),
      }
    );
    return;
  }
  await mutateLocal((db) => {
    const user = db.users.find((entry) => entry.id === userId);
    if (user) user.address = normalizedAddress;
  });
}

async function listSupplierInventory(options: {
  supplierId?: string;
  productId?: string;
  productIds?: string[];
  slug?: string;
} = {}) {
  if (hasSupabaseConfig()) {
    const params = new URLSearchParams({ select: "*", limit: "10000" });
    if (options.supplierId) params.set("supplier_id", `eq.${options.supplierId}`);
    if (options.productId) {
      params.set("product_id", `eq.${options.productId}`);
    } else if (options.productIds?.length) {
      params.set("product_id", `in.(${options.productIds.join(",")})`);
    }
    if (options.slug) params.set("product_data->>slug", `eq.${options.slug}`);
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_supplier_inventory?${params.toString()}`
    );
    return rows.map(supplierInventoryFromRow);
  }
  return readLocalDb().supplierInventory.filter((entry) =>
    (!options.supplierId || entry.supplierId === options.supplierId) &&
    (!options.productId || entry.productId === options.productId) &&
    (!options.productIds?.length || options.productIds.includes(entry.productId)) &&
    (!options.slug || entry.productData?.slug === options.slug)
  );
}

export async function getPublicSupplierCatalog() {
  const records = (await listSupplierInventory()).filter((entry) => entry.isPublished);
  const recordById = new Map(records.map((entry) => [entry.productId, entry]));
  return {
    products: records
      .filter((entry) => entry.productData)
      .map((entry) => applySupplierAvailability(entry.productData!, entry)),
    updates: records
      .filter((entry) => !entry.productData)
      .map((entry) => ({
        id: entry.productId,
        inStock: entry.inStock,
        totalStock: entry.inStock
          ? PRODUCTS.find((product) => product.id === entry.productId)?.totalStock ?? 0
          : 0,
      }))
      .filter((entry) => recordById.has(entry.id)),
  };
}

export async function getShopProductById(productId: string) {
  const staticProduct = PRODUCTS.find((product) => product.id === productId);
  const records = await listSupplierInventory({ productId });
  const record = records.find((entry) => entry.isPublished);
  if (staticProduct) return applySupplierAvailability(staticProduct, record);
  if (!record?.productData) return null;
  return applySupplierAvailability(record.productData, record);
}

export async function getPublicSupplierStock(productId: string) {
  if (!/^[A-Za-z0-9_-]{1,100}$/.test(productId)) return null;
  const product = await getShopProductById(productId);
  if (!product) return null;
  return {
    id: product.id,
    inStock: product.inStock,
    totalStock: product.totalStock,
  };
}

export async function getShopProductsByIds(productIds: string[]) {
  const ids = [...new Set(productIds.filter((id) => /^[A-Za-z0-9_-]{1,100}$/.test(id)))];
  if (ids.length === 0) return new Map<string, Product>();
  const records = await listSupplierInventory({ productIds: ids });
  const recordById = new Map(records.map((entry) => [entry.productId, entry]));
  const products = new Map<string, Product>();
  for (const id of ids) {
    const record = recordById.get(id);
    if (record && !record.isPublished) continue;
    const staticProduct = PRODUCTS.find((product) => product.id === id);
    const product = staticProduct || record?.productData;
    if (product) products.set(id, applySupplierAvailability(product, record));
  }
  return products;
}

export async function getShopProductBySlug(slug: string) {
  const staticProduct = PRODUCTS.find((product) => product.slug === slug);
  if (staticProduct) return getShopProductById(staticProduct.id);
  const records = (await listSupplierInventory({ slug })).filter((entry) => entry.isPublished);
  const record = records[0];
  return record?.productData
    ? applySupplierAvailability(record.productData, record)
    : null;
}

export async function listSupplierProducts(scope: string | string[]) {
  const supplierIds = [...new Set((Array.isArray(scope) ? scope : [scope]).filter(isShopSupplierId))];
  if (supplierIds.length === 0) return [];
  const recordGroups = await Promise.all(supplierIds.map((supplierId) => listSupplierInventory({ supplierId })));
  const records = recordGroups.flat();
  const recordById = new Map(records.map((entry) => [entry.productId, entry]));
  const staticProducts = PRODUCTS
    .filter((product) => supplierIds.includes(product.supplier as ShopSupplierId))
    .map((product) => applySupplierAvailability(product, recordById.get(product.id)));
  const staticIds = new Set(staticProducts.map((product) => product.id));
  const addedProducts = records
    .filter((entry) => entry.isPublished && entry.productData && !staticIds.has(entry.productId))
    .map((entry) => applySupplierAvailability(entry.productData!, entry));
  return [...staticProducts, ...addedProducts];
}

export async function addSupplierProduct(supplierId: string, product: Product) {
  const record: SupplierInventoryRecord = {
    productId: product.id,
    supplierId,
    inStock: product.inStock,
    isPublished: true,
    productData: { ...product, supplier: supplierId },
    updatedAt: new Date().toISOString(),
  };
  if (hasSupabaseConfig()) {
    await supabaseRequest<unknown>("decorex_supplier_inventory", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify(supplierInventoryToRow(record)),
    });
    return;
  }
  await mutateLocal((db) => {
    if (db.supplierInventory.some((entry) => entry.productId === product.id)) {
      throw new IdentityConflictError("Mã sản phẩm đã tồn tại.");
    }
    db.supplierInventory.push(record);
  });
}

export async function updateSupplierProductAvailability(
  scope: string | string[],
  productId: string,
  inStock: boolean
) {
  const supplierIds = [...new Set((Array.isArray(scope) ? scope : [scope]).filter(isShopSupplierId))];
  if (supplierIds.length === 0) return false;
  const staticProduct = PRODUCTS.find((product) => product.id === productId);
  if (staticProduct && !supplierIds.includes(staticProduct.supplier as ShopSupplierId)) return false;
  const now = new Date().toISOString();
  if (hasSupabaseConfig()) {
    let recordSupplierId = staticProduct?.supplier || "";
    if (!staticProduct) {
      const found = await supabaseRequest<Record<string, unknown>[]>(
        `decorex_supplier_inventory?product_id=eq.${encodeURIComponent(productId)}&select=supplier_id&limit=1`
      );
      recordSupplierId = String(found[0]?.supplier_id || "");
      if (!supplierIds.includes(recordSupplierId as ShopSupplierId)) return false;
    }
    if (staticProduct) {
      await supabaseRequest<unknown>(
        "decorex_supplier_inventory?on_conflict=product_id",
        {
          method: "POST",
          headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
          body: JSON.stringify({
            product_id: productId,
            supplier_id: recordSupplierId,
            in_stock: inStock,
            is_published: true,
            product_data: null,
            updated_at: now,
          }),
        }
      );
      return true;
    }
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_supplier_inventory?product_id=eq.${encodeURIComponent(productId)}&supplier_id=eq.${encodeURIComponent(recordSupplierId)}&select=product_id`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({ in_stock: inStock, updated_at: now }),
      }
    );
    return rows.length > 0;
  }

  return mutateLocal((db) => {
    const record = db.supplierInventory.find((entry) => entry.productId === productId);
    if (record) {
      if (!supplierIds.includes(record.supplierId as ShopSupplierId)) return false;
      record.inStock = inStock;
      record.updatedAt = now;
      return true;
    }
    if (!staticProduct) return false;
    db.supplierInventory.push({
      productId,
      supplierId: staticProduct.supplier,
      inStock,
      isPublished: true,
      productData: null,
      updatedAt: now,
    });
    return true;
  });
}

export async function getSupplierSalesSummary(scope: string | string[]): Promise<SupplierSalesSummary> {
  const supplierIds = [...new Set((Array.isArray(scope) ? scope : [scope]).filter(isShopSupplierId))];
  if (supplierIds.length === 0) return { totalRevenue: 0, totalOrders: 0, totalUnits: 0, products: [] };

  const productTotals = new Map<string, SupplierSalesSummary["products"][number]>();
  let totalRevenue = 0;
  let totalUnits = 0;
  let totalOrders = 0;
  for (const order of await listOrders({ limit: 1000 })) {
    if (order.status === "cancelled" || isTestOrder(order)) continue;
    let hasSupplierItems = false;
    for (const item of order.items) {
      if (!supplierIds.includes(item.supplier as ShopSupplierId)) continue;
      hasSupplierItems = true;
      const revenue = (item.basePrice + item.extraPrice) * item.quantity;
      const previous = productTotals.get(item.productId) || {
        productId: item.productId,
        name: item.name,
        units: 0,
        revenue: 0,
      };
      previous.units += item.quantity;
      previous.revenue += revenue;
      productTotals.set(item.productId, previous);
      totalRevenue += revenue;
      totalUnits += item.quantity;
    }
    if (hasSupplierItems) totalOrders += 1;
  }
  return {
    totalRevenue,
    totalOrders,
    totalUnits,
    products: [...productTotals.values()].sort((a, b) => b.revenue - a.revenue),
  };
}

export async function listOrders(options: {
  limit?: number;
  offset?: number;
  userId?: string;
} = {}) {
  const rawLimit = Number(options.limit ?? 1000);
  const rawOffset = Number(options.offset ?? 0);
  const limit = Math.max(
    1,
    Math.min(1000, Number.isFinite(rawLimit) ? Math.floor(rawLimit) : 1000)
  );
  const offset = Math.max(0, Number.isFinite(rawOffset) ? Math.floor(rawOffset) : 0);
  if (hasSupabaseConfig()) {
    const params = new URLSearchParams({
      select: "*",
      order: "created_at.desc",
      limit: String(limit),
      offset: String(offset),
    });
    if (options.userId) params.set("user_id", `eq.${options.userId}`);
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?${params.toString()}`
    );
    return rows.map(orderFromRow);
  }
  return [...readLocalDb().orders]
    .filter((order) => !options.userId || order.userId === options.userId)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(offset, offset + limit);
}

export async function getOrderByCode(orderCode: string) {
  if (hasSupabaseConfig()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?select=*&order_code=eq.${encodeURIComponent(orderCode)}&limit=1`
    );
    return rows[0] ? orderFromRow(rows[0]) : null;
  }
  return readLocalDb().orders.find((order) => order.orderCode === orderCode) || null;
}

function initialFulfillmentStatus(status: OrderStatus): SupplierFulfillmentStatus {
  if (status === "completed") return "delivered";
  if (status === "shipping") return "shipping";
  if (status === "crafting") return "preparing";
  return "pending";
}

function makeInitialFulfillment(order: ServerOrder, supplierId: string): SupplierFulfillment {
  const status = initialFulfillmentStatus(order.status);
  const at = order.updatedAt || order.createdAt || new Date().toISOString();
  return {
    orderCode: order.orderCode,
    supplierId,
    status,
    estimatedDeliveryAt: "",
    carrier: "",
    trackingNumber: "",
    events: [{
      status,
      at,
      label: order.status === "cancelled" ? "Đơn đã hủy" : status === "delivered" ? "Đơn đã hoàn tất" : "Đơn hàng chuyển đến shop",
    }],
    createdAt: order.createdAt || at,
    updatedAt: at,
  };
}

export async function ensureSupplierFulfillmentsForOrder(order: ServerOrder) {
  if (order.status === "cancelled") return;
  const supplierIds = [...new Set(order.items
    .map((item) => item.supplier)
    .filter((supplierId) => isShopSupplierId(supplierId)))];
  if (supplierIds.length === 0) return;

  const records = supplierIds.map((supplierId) => makeInitialFulfillment(order, supplierId));
  if (hasSupabaseConfig()) {
    await supabaseRequest<unknown>(
      "decorex_supplier_fulfillments?on_conflict=order_code,supplier_id",
      {
        method: "POST",
        headers: { Prefer: "resolution=ignore-duplicates,return=minimal" },
        body: JSON.stringify(records.map(fulfillmentToRow)),
      }
    );
    return;
  }

  await mutateLocal((db) => {
    for (const record of records) {
      if (!db.supplierFulfillments.some((entry) =>
        entry.orderCode === record.orderCode && entry.supplierId === record.supplierId
      )) db.supplierFulfillments.push(record);
    }
  });
}

function safeOrderCodesFilter(orderCodes: string[]) {
  const codes = [...new Set(orderCodes.filter((code) => /^[A-Za-z0-9_-]{1,100}$/.test(code)))];
  if (codes.length === 0) return "";
  return `in.(${codes.map((code) => `"${code}"`).join(",")})`;
}

function toSupplierOrderView(
  order: ServerOrder,
  fulfillment: SupplierFulfillment,
  supplierId: string
): SupplierOrderView | null {
  const items = order.items
    .filter((item) => item.supplier === supplierId)
    .map((item) => ({
      key: item.key,
      name: item.name,
      image: item.image,
      variantId: item.variantId,
      imageIsReference: item.imageIsReference,
      imageFocus: item.imageFocus,
      quantity: item.quantity,
      colorName: item.colorName,
      packagingLabel: item.packagingLabel,
      cardMessage: item.cardMessage,
      lineTotal: (item.basePrice + item.extraPrice) * item.quantity,
    }));
  if (items.length === 0) return null;
  return {
    orderCode: order.orderCode,
    createdAt: order.createdAt,
    orderStatus: order.status,
    customerName: order.customerName,
    phone: order.phone,
    address: order.address,
    customerNote: order.deliveryDate,
    paymentMethod: order.paymentMethod,
    prepaymentAmount: order.paymentDueNow,
    prepaymentReceived: Math.min(order.amountPaid, order.paymentDueNow),
    prepaymentConfirmed:
      order.paymentDueNow <= 0 || order.amountPaid >= order.paymentDueNow,
    items,
    fulfillment,
  };
}

export async function listSupplierFulfillmentOrders(scope: string | string[]) {
  const supplierIds = [...new Set((Array.isArray(scope) ? scope : [scope]).filter(isShopSupplierId))];
  if (supplierIds.length === 0) return [];

  if (hasSupabaseConfig()) {
    const fulfillmentGroups = await Promise.all(supplierIds.map((supplierId) => {
      const params = new URLSearchParams({
        select: "*",
        supplier_id: `eq.${supplierId}`,
        order: "created_at.desc",
        limit: "1000",
      });
      return supabaseRequest<Record<string, unknown>[]>(
        `decorex_supplier_fulfillments?${params.toString()}`
      );
    }));
    const fulfillmentRows = fulfillmentGroups.flat();
    const fulfillments = fulfillmentRows.map(fulfillmentFromRow);
    const orderCodes = safeOrderCodesFilter(fulfillments.map((entry) => entry.orderCode));
    const orderRows = orderCodes ? await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?select=order_code,status,created_at,updated_at,customer_name,phone,address,delivery_date,payment_method,payment_status,total,payment_due_now,amount_paid,items&order_code=${encodeURIComponent(orderCodes)}&limit=1000`
    ) : [];
    const orders = orderRows.map(orderFromRow);
    const orderByCode = new Map(orders.map((order) => [order.orderCode, order]));
    const active = fulfillments.flatMap((fulfillment) => {
      const order = orderByCode.get(fulfillment.orderCode);
      if (!order || order.status === "cancelled" || isTestOrder(order)) return [];
      const view = toSupplierOrderView(order, fulfillment, fulfillment.supplierId);
      return view ? [view] : [];
    });
    const cancelledRows = await supabaseRequest<Record<string, unknown>[]>(
      "decorex_orders?select=order_code,status,created_at,updated_at,customer_name,phone,address,delivery_date,payment_method,payment_status,total,payment_due_now,amount_paid,items&status=eq.cancelled&order=created_at.desc&limit=1000"
    );
    const cancelled = cancelledRows.map(orderFromRow).filter((order) => !isTestOrder(order)).flatMap((order) => supplierIds.flatMap((supplierId) => {
      const view = toSupplierOrderView(order, makeInitialFulfillment(order, supplierId), supplierId);
      return view ? [view] : [];
    }));
    return [...active, ...cancelled].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  await mutateLocal((db) => {
    for (const order of db.orders) {
      if (order.status === "cancelled") continue;
      const supplierIds = [...new Set(order.items
        .map((item) => item.supplier)
        .filter((itemSupplier) => isShopSupplierId(itemSupplier)))];
      for (const supplierId of supplierIds) {
        if (!order.items.some((item) => item.supplier === supplierId)) continue;
        if (db.supplierFulfillments.some((entry) =>
          entry.orderCode === order.orderCode && entry.supplierId === supplierId
        )) continue;
        db.supplierFulfillments.push(makeInitialFulfillment(order, supplierId));
      }
    }
  });
  const db = readLocalDb();
  const ordersByCode = new Map(db.orders.map((order) => [order.orderCode, order]));
  const cancelled = db.orders.filter((order) => order.status === "cancelled" && !isTestOrder(order)).flatMap((order) => supplierIds.flatMap((supplierId) => {
    const view = toSupplierOrderView(order, makeInitialFulfillment(order, supplierId), supplierId);
    return view ? [view] : [];
  }));
  const active = db.supplierFulfillments
    .filter((entry) => supplierIds.includes(entry.supplierId as ShopSupplierId))
    .flatMap((fulfillment) => {
      const order = ordersByCode.get(fulfillment.orderCode);
      if (!order || order.status === "cancelled" || isTestOrder(order)) return [];
      const view = toSupplierOrderView(order, fulfillment, fulfillment.supplierId);
      return view ? [view] : [];
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  return [...active, ...cancelled].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export async function getSupplierFulfillmentOrder(supplierId: string, orderCode: string) {
  const order = (await listSupplierFulfillmentOrders(supplierId))
    .find((entry) => entry.orderCode === orderCode);
  return order || null;
}

export async function listCustomerFulfillmentSummaries(orderCodes: string[]) {
  const summaries = new Map<string, CustomerFulfillmentSummary[]>();
  const filter = safeOrderCodesFilter(orderCodes);
  if (!filter) return summaries;

  const records = hasSupabaseConfig()
    ? (await supabaseRequest<Record<string, unknown>[]>(
        `decorex_supplier_fulfillments?select=*&order_code=${encodeURIComponent(filter)}&limit=1000`
      )).map(fulfillmentFromRow)
    : readLocalDb().supplierFulfillments.filter((entry) => orderCodes.includes(entry.orderCode));
  for (const record of records) {
    const entry: CustomerFulfillmentSummary = {
      supplierId: record.supplierId,
      status: record.status,
      estimatedDeliveryAt: record.estimatedDeliveryAt,
      carrier: record.carrier,
      trackingNumber: record.trackingNumber,
      events: record.events,
    };
    summaries.set(record.orderCode, [...(summaries.get(record.orderCode) || []), entry]);
  }
  return summaries;
}

export class SupplierFulfillmentConflictError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "SupplierFulfillmentConflictError";
  }
}

function fulfillmentStatusLabel(status: SupplierFulfillmentStatus) {
  const labels: Record<SupplierFulfillmentStatus, string> = {
    pending: "Đơn hàng chuyển đến shop",
    accepted: "Shop đã xác nhận nhận đơn",
    preparing: "Shop bắt đầu chuẩn bị đơn",
    shipping: "Shop đã bàn giao giao hàng",
    delivered: "Đơn đã giao cho khách",
  };
  return labels[status];
}

export async function updateSupplierFulfillment(
  orderCode: string,
  supplierId: string,
  patch: {
    status?: SupplierFulfillmentStatus;
    estimatedDeliveryAt?: string;
    carrier?: string;
    trackingNumber?: string;
  },
  expectedStatus?: SupplierFulfillmentStatus
) {
  let current: SupplierFulfillment | null;
  if (hasSupabaseConfig()) {
    const params = new URLSearchParams({
      select: "*",
      order_code: `eq.${orderCode}`,
      supplier_id: `eq.${supplierId}`,
      limit: "1",
    });
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_supplier_fulfillments?${params.toString()}`
    );
    current = rows[0] ? fulfillmentFromRow(rows[0]) : null;
  } else {
    current = readLocalDb().supplierFulfillments.find((entry) =>
      entry.orderCode === orderCode && entry.supplierId === supplierId
    ) || null;
  }
  if (!current) return null;
  if (expectedStatus && current.status !== expectedStatus) {
    throw new SupplierFulfillmentConflictError("Đơn vừa được cập nhật ở nơi khác. Hãy tải lại danh sách.");
  }

  const now = new Date().toISOString();
  const next: SupplierFulfillment = {
    ...current,
    ...patch,
    events: [...current.events],
    updatedAt: now,
  };
  if (patch.status && patch.status !== current.status) {
    next.events.push({ status: patch.status, at: now, label: fulfillmentStatusLabel(patch.status) });
  }
  if (patch.estimatedDeliveryAt !== undefined && patch.estimatedDeliveryAt !== current.estimatedDeliveryAt) {
    next.events.push({ status: next.status, at: now, label: "Cập nhật thời gian dự kiến giao" });
  }
  next.carrier = next.carrier.slice(0, 120);
  next.trackingNumber = next.trackingNumber.slice(0, 120);
  next.events = next.events.slice(-40);

  if (hasSupabaseConfig()) {
    const params = new URLSearchParams({
      order_code: `eq.${orderCode}`,
      supplier_id: `eq.${supplierId}`,
    });
    if (expectedStatus) params.set("status", `eq.${expectedStatus}`);
    const payload = {
      status: next.status,
      estimated_delivery_at: next.estimatedDeliveryAt || null,
      carrier: next.carrier,
      tracking_number: next.trackingNumber,
      events: next.events,
      updated_at: now,
    };
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_supplier_fulfillments?${params.toString()}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(payload),
      }
    );
    if (!rows[0]) {
      throw new SupplierFulfillmentConflictError("Đơn vừa được cập nhật ở nơi khác. Hãy tải lại danh sách.");
    }
    return fulfillmentFromRow(rows[0]);
  }

  return mutateLocal((db) => {
    const record = db.supplierFulfillments.find((entry) =>
      entry.orderCode === orderCode && entry.supplierId === supplierId
    );
    if (!record) return null;
    if (expectedStatus && record.status !== expectedStatus) {
      throw new SupplierFulfillmentConflictError("Đơn vừa được cập nhật ở nơi khác. Hãy tải lại danh sách.");
    }
    Object.assign(record, next);
    return record;
  });
}

function aggregateOrderStatus(statuses: SupplierFulfillmentStatus[]): OrderStatus {
  if (statuses.length > 0 && statuses.every((status) => status === "delivered")) return "completed";
  if (statuses.some((status) => status === "shipping" || status === "delivered")) return "shipping";
  if (statuses.some((status) => status === "accepted" || status === "preparing")) return "crafting";
  return "pending";
}

export async function syncOrderStatusFromSupplierFulfillments(orderCode: string) {
  if (hasSupabaseConfig()) {
    const params = new URLSearchParams({
      select: "status",
      order_code: `eq.${orderCode}`,
      limit: "100",
    });
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_supplier_fulfillments?${params.toString()}`
    );
    if (rows.length === 0) return;
    const order = await getOrderByCode(orderCode);
    if (!order || order.status === "cancelled") return;
    await updateOrder(orderCode, {
      status: aggregateOrderStatus(rows.map((row) => String(row.status) as SupplierFulfillmentStatus)),
      updatedAt: new Date().toISOString(),
    });
    return;
  }

  await mutateLocal((db) => {
    const order = db.orders.find((entry) => entry.orderCode === orderCode);
    if (!order || order.status === "cancelled") return;
    const statuses = db.supplierFulfillments
      .filter((entry) => entry.orderCode === orderCode)
      .map((entry) => entry.status);
    if (statuses.length === 0) return;
    order.status = aggregateOrderStatus(statuses);
    order.updatedAt = new Date().toISOString();
  });
}

export async function getAdminOrderStats() {
  const orders = await listOrders({ limit: 1000 });
  const businessOrders = orders.filter(
    (order) => order.status !== "cancelled" && !isTestOrder(order)
  );
  if (hasSupabaseConfig()) {
    const row = await supabaseRequest<{
      totalOrders?: number;
      pendingCount?: number;
      customerCount?: number;
      totalRevenue?: number;
      totalSubtotal?: number;
      totalCommission25?: number;
      totalSupplierPayout75?: number;
    }>("rpc/decorex_admin_stats", { method: "POST", body: "{}" });
    return {
      totalOrders: Number(row.totalOrders || 0),
      pendingCount: businessOrders.filter((order) => order.status === "pending").length,
      customerCount: Number(row.customerCount || 0),
      totalRevenue: businessOrders.reduce((sum, order) => sum + order.total, 0),
      totalPaid: businessOrders.reduce((sum, order) => sum + order.amountPaid, 0),
      totalSubtotal: businessOrders.reduce((sum, order) => sum + order.subtotal, 0),
      totalCommission25: businessOrders.reduce((sum, order) => sum + order.platformCommission25, 0),
      totalSupplierPayout75: businessOrders.reduce((sum, order) => sum + order.supplierPayout75, 0),
    };
  }
  const db = readLocalDb();
  const activeOrders = businessOrders;
  const totalSubtotal = activeOrders.reduce((sum, order) => sum + order.subtotal, 0);
  const totalCommission25 = activeOrders.reduce(
    (sum, order) => sum + order.platformCommission25,
    0
  );
  return {
    totalOrders: db.orders.length,
    pendingCount: activeOrders.filter((order) => order.status === "pending").length,
    customerCount: db.users.filter((user) => user.role === "customer").length,
    totalRevenue: activeOrders.reduce((sum, order) => sum + order.total, 0),
    totalPaid: activeOrders.reduce((sum, order) => sum + order.amountPaid, 0),
    totalSubtotal,
    totalCommission25,
    totalSupplierPayout75: activeOrders.reduce(
      (sum, order) => sum + order.supplierPayout75,
      0
    ),
  };
}

async function findOrderByIdempotencyKey(idempotencyKey: string) {
  if (hasSupabaseConfig()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?select=*&idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&limit=1`
    );
    return rows[0] ? orderFromRow(rows[0]) : null;
  }
  return readLocalDb().orders.find((order) => order.idempotencyKey === idempotencyKey) || null;
}

export async function createOrder(order: ServerOrder) {
  if (hasSupabaseConfig()) {
    try {
      const rows = await supabaseRequest<Record<string, unknown>[]>(
        "decorex_orders?on_conflict=idempotency_key",
        {
          method: "POST",
          headers: {
            Prefer: "resolution=ignore-duplicates,return=representation",
          },
          body: JSON.stringify(orderToRow(order)),
        }
      );
      if (rows[0]) return orderFromRow(rows[0]);
    } catch (error) {
      const existing = await findOrderByIdempotencyKey(order.idempotencyKey);
      if (existing) return existing;
      throw error;
    }
    const existing = await findOrderByIdempotencyKey(order.idempotencyKey);
    if (existing) return existing;
    throw new Error("Không nhận được xác nhận lưu đơn hàng.");
  }

  return mutateLocal((db) => {
    const existing = db.orders.find(
      (entry) => entry.idempotencyKey === order.idempotencyKey
    );
    if (existing) return existing;
    db.orders.unshift(order);
    return order;
  });
}

export async function updateOrder(
  orderCode: string,
  patch: Partial<Pick<ServerOrder, "status" | "adminNote" | "paymentStatus" | "amountPaid" | "updatedAt">>,
  cancelFromStatus?: OrderStatus
) {
  if (hasSupabaseConfig()) {
    const payload: Record<string, unknown> = {};
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.adminNote !== undefined) payload.admin_note = patch.adminNote;
    if (patch.paymentStatus !== undefined) payload.payment_status = patch.paymentStatus;
    if (patch.amountPaid !== undefined) payload.amount_paid = patch.amountPaid;
    payload.updated_at = patch.updatedAt || new Date().toISOString();
    const cancellationFilter = cancelFromStatus
      ? `&status=eq.${cancelFromStatus}&amount_paid=eq.0&payment_status=not.in.(paid,partially_paid)`
      : patch.amountPaid !== undefined ? "&status=neq.cancelled" : "";
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?order_code=eq.${encodeURIComponent(orderCode)}${cancellationFilter}`,
      {
        method: "PATCH",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify(payload),
      }
    );
    return rows[0] ? orderFromRow(rows[0]) : null;
  }

  return mutateLocal((db) => {
    const order = db.orders.find((entry) => entry.orderCode === orderCode);
    if (!order) return null;
    if (patch.amountPaid !== undefined && order.status === "cancelled") return null;
    if (
      cancelFromStatus &&
      (order.status !== cancelFromStatus ||
        order.amountPaid > 0 ||
        order.paymentStatus === "paid" ||
        order.paymentStatus === "partially_paid")
    ) return null;
    Object.assign(order, patch, { updatedAt: patch.updatedAt || new Date().toISOString() });
    return order;
  });
}

export interface SePayTransferInput {
  transactionId: string;
  orderCode: string | null;
  accountNumber: string;
  transferAmount: number;
  transferContent: string;
  payload: Record<string, unknown>;
}

export async function processSePayTransfer(input: SePayTransferInput) {
  const result = await supabaseRequest<{
    accepted?: boolean;
    duplicate?: boolean;
    matched?: boolean;
    amountPaid?: number;
    paymentStatus?: PaymentStatus;
  }>("rpc/process_decorex_sepay_transfer", {
    method: "POST",
    body: JSON.stringify({
      p_transaction_id: input.transactionId,
      p_order_code: input.orderCode,
      p_account_number: input.accountNumber,
      p_transfer_amount: input.transferAmount,
      p_transfer_content: input.transferContent,
      p_payload: input.payload,
    }),
  });
  return result;
}

export async function recordPageView(visitorHash: string, pathname: string) {
  const safePath = pathname.slice(0, 240) || "/";
  if (hasSupabaseConfig()) {
    await supabaseRequest<unknown>("rpc/track_decorex_visit", {
      method: "POST",
      body: JSON.stringify({ p_visitor_hash: visitorHash, p_path: safePath }),
    });
    return;
  }
  await mutateLocal((db) => {
    const now = new Date().toISOString();
    const visitor = db.visitors.find((entry) => entry.visitorHash === visitorHash);
    if (visitor) {
      visitor.lastSeenAt = now;
      visitor.lastPath = safePath;
      visitor.pageViews += 1;
    } else {
      db.visitors.push({
        visitorHash,
        firstSeenAt: now,
        lastSeenAt: now,
        lastPath: safePath,
        pageViews: 1,
      });
    }
  });
}

export async function getVisitorStats(): Promise<VisitorStats> {
  if (hasSupabaseConfig()) {
    const result = await supabaseRequest<
      | { unique_visitors: number; page_views: number }
      | Array<{ unique_visitors: number; page_views: number }>
    >("rpc/decorex_visitor_stats", {
      method: "POST",
      body: "{}",
    });
    const row = Array.isArray(result) ? result[0] : result;
    return {
      uniqueVisitors: Number(row?.unique_visitors || 0),
      pageViews: Number(row?.page_views || 0),
    };
  }
  const visitors = readLocalDb().visitors;
  return {
    uniqueVisitors: visitors.length,
    pageViews: visitors.reduce((sum, entry) => sum + entry.pageViews, 0),
  };
}

export function createSessionToken(user: SafeUser): string {
  const secret = process.env.DECOREX_SESSION_SECRET;
  if (!secret && REQUIRES_REMOTE_DB) {
    throw new Error("Thiếu khóa phiên đăng nhập trên máy chủ.");
  }
  const payload = {
    uid: user.id,
    role: user.role,
    exp: Date.now() + 1000 * 60 * 60 * 24 * 7,
  };
  const encoded = Buffer.from(JSON.stringify(payload), "utf-8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", secret || LOCAL_SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

interface SessionPayload {
  uid: string;
  role: UserRole;
  exp: number;
}

export function verifySessionToken(token: string): SessionPayload | null {
  if (!token || !token.includes(".")) return null;
  const [encoded, signature] = token.split(".");
  if (!encoded || !signature) return null;
  const secret = process.env.DECOREX_SESSION_SECRET;
  if (!secret && REQUIRES_REMOTE_DB) return null;
  const expected = crypto
    .createHmac("sha256", secret || LOCAL_SESSION_SECRET)
    .update(encoded)
    .digest("base64url");
  const givenBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);
  if (
    givenBuffer.length !== expectedBuffer.length ||
    !crypto.timingSafeEqual(givenBuffer, expectedBuffer)
  ) {
    return null;
  }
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
  const found = await getUserById(verified.uid);
  if (!found || found.role !== verified.role) return null;
  return toSafeUser(found);
}

export function resolveSupplierForProduct(productId: string): string {
  if (productId === "custom-bouquet") return "Xưởng Tự Mix DecoreX";
  const match = PRODUCTS.find((product) => product.id === productId);
  return match?.supplier || "Len Handmade ND";
}
