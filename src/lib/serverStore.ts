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

export type PaymentStatus =
  | "awaiting_deposit"
  | "awaiting_transfer"
  | "cod_due"
  | "paid";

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

export interface CustomBouquetSelection {
  paperId: string;
  stems: Array<{ id: string; quantity: number }>;
  addonIds: string[];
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
  depositRequired: boolean;
  depositAmount: number;
  paymentDueNow: number;
  paymentDueOnDelivery: number;
  platformCommission25: number;
  supplierPayout75: number;
  adminNote: string;
  items: ServerOrderItem[];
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
}

export interface VisitorStats {
  uniqueVisitors: number;
  pageViews: number;
}

export const SESSION_COOKIE_NAME = "decorex_session";
const IS_SERVERLESS_ENV = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);
const REQUIRES_REMOTE_DB = IS_SERVERLESS_ENV || process.env.NODE_ENV === "production";
const DB_DIR = IS_SERVERLESS_ENV
  ? path.join(os.tmpdir(), "decorex-data-store")
  : path.join(process.cwd(), "data-store");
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

function useSupabase() {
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
  };
}

function emptyDatabase(): DecoreXDatabase {
  return { users: [], orders: [], visitors: [] };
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
        depositRequired: legacy.depositRequired || false,
        depositAmount: legacy.depositAmount || 0,
        paymentDueNow: legacy.paymentDueNow || 0,
        paymentDueOnDelivery:
          legacy.paymentDueOnDelivery ?? legacy.total ?? 0,
      };
    }),
    visitors: Array.isArray(parsed.visitors) ? parsed.visitors : [],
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
  return {
    id: String(row.id),
    email: String(row.email || ""),
    username: String(row.username || ""),
    name: String(row.name || ""),
    phone: String(row.phone || ""),
    address: String(row.address || ""),
    role: row.role === "admin" ? "admin" : "customer",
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
    phone: normalizePhone(user.phone),
    address: user.address,
    role: user.role,
    password_salt: user.passwordSalt,
    password_hash: user.passwordHash,
    created_at: user.createdAt,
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

  if (useSupabase()) {
    await supabaseRequest<unknown>(
      "decorex_orders?order_code=eq.DX-26001",
      { method: "DELETE" }
    );
    await supabaseRequest<unknown>(
      "decorex_users?id=in.(usr_admin_decorex,usr_customer_decorex)",
      { method: "DELETE" }
    );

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
    db.users = db.users.filter(
      (user) => !["usr_admin_decorex", "usr_customer_decorex"].includes(user.id)
    );
    db.orders = db.orders.filter((order) => order.orderCode !== "DX-26001");
    const existing = db.users.find((user) => normalizePhone(user.phone) === phone);
    if (existing) {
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
  await ensureAdminAccount();
  const value = identifier.trim();
  const email = value.toLowerCase();
  const phone = normalizePhone(value);
  const looksLikePhone = /^0[35789]\d{8}$/.test(phone);

  if (useSupabase()) {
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
    const found = rows[0] ? userFromRow(rows[0]) : null;
    if (found?.role === "admin" && normalizePhone(value) !== normalizePhone(found.phone)) {
      return null;
    }
    return found;
  }

  const db = readLocalDb();
  const found =
    db.users.find((user) =>
      email.includes("@")
        ? user.email.toLowerCase() === email
        : looksLikePhone
          ? normalizePhone(user.phone) === phone
          : user.username.toLowerCase() === email
    ) || null;
  if (found?.role === "admin" && normalizePhone(value) !== normalizePhone(found.phone)) {
    return null;
  }
  return found;
}

export async function getUserById(id: string) {
  await ensureAdminAccount();
  if (useSupabase()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_users?select=*&id=eq.${encodeURIComponent(id)}&limit=1`
    );
    return rows[0] ? userFromRow(rows[0]) : null;
  }
  return readLocalDb().users.find((user) => user.id === id) || null;
}

export async function listUsers() {
  await ensureAdminAccount();
  if (useSupabase()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      "decorex_users?select=id,role&limit=5000"
    );
    return rows.map(userFromRow);
  }
  return readLocalDb().users;
}

export async function createUser(user: StoredUser) {
  await ensureAdminAccount();
  if (useSupabase()) {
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
    if (db.users.some((entry) => normalizePhone(entry.phone) === phone)) {
      throw new IdentityConflictError("Số điện thoại đã tồn tại.");
    }
    db.users.push({ ...user, phone });
    return { ...user, phone };
  });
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
  if (useSupabase()) {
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
  if (useSupabase()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?select=*&order_code=eq.${encodeURIComponent(orderCode)}&limit=1`
    );
    return rows[0] ? orderFromRow(rows[0]) : null;
  }
  return readLocalDb().orders.find((order) => order.orderCode === orderCode) || null;
}

export async function getAdminOrderStats() {
  if (useSupabase()) {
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
      pendingCount: Number(row.pendingCount || 0),
      customerCount: Number(row.customerCount || 0),
      totalRevenue: Number(row.totalRevenue || 0),
      totalSubtotal: Number(row.totalSubtotal || 0),
      totalCommission25: Number(row.totalCommission25 || 0),
      totalSupplierPayout75: Number(row.totalSupplierPayout75 || 0),
    };
  }
  const db = readLocalDb();
  const activeOrders = db.orders.filter((order) => order.status !== "cancelled");
  const totalSubtotal = activeOrders.reduce((sum, order) => sum + order.subtotal, 0);
  const totalCommission25 = activeOrders.reduce(
    (sum, order) => sum + order.platformCommission25,
    0
  );
  return {
    totalOrders: db.orders.length,
    pendingCount: db.orders.filter((order) => order.status === "pending").length,
    customerCount: db.users.filter((user) => user.role === "customer").length,
    totalRevenue: activeOrders.reduce((sum, order) => sum + order.total, 0),
    totalSubtotal,
    totalCommission25,
    totalSupplierPayout75: activeOrders.reduce(
      (sum, order) => sum + order.supplierPayout75,
      0
    ),
  };
}

async function findOrderByIdempotencyKey(idempotencyKey: string) {
  if (useSupabase()) {
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?select=*&idempotency_key=eq.${encodeURIComponent(idempotencyKey)}&limit=1`
    );
    return rows[0] ? orderFromRow(rows[0]) : null;
  }
  return readLocalDb().orders.find((order) => order.idempotencyKey === idempotencyKey) || null;
}

export async function createOrder(order: ServerOrder) {
  if (useSupabase()) {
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
  patch: Partial<Pick<ServerOrder, "status" | "adminNote" | "paymentStatus" | "updatedAt">>
) {
  if (useSupabase()) {
    const payload: Record<string, unknown> = {};
    if (patch.status !== undefined) payload.status = patch.status;
    if (patch.adminNote !== undefined) payload.admin_note = patch.adminNote;
    if (patch.paymentStatus !== undefined) payload.payment_status = patch.paymentStatus;
    payload.updated_at = patch.updatedAt || new Date().toISOString();
    const rows = await supabaseRequest<Record<string, unknown>[]>(
      `decorex_orders?order_code=eq.${encodeURIComponent(orderCode)}`,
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
    Object.assign(order, patch, { updatedAt: patch.updatedAt || new Date().toISOString() });
    return order;
  });
}

export async function recordPageView(visitorHash: string, pathname: string) {
  const safePath = pathname.slice(0, 240) || "/";
  if (useSupabase()) {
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
  if (useSupabase()) {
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
  await ensureAdminAccount();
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
