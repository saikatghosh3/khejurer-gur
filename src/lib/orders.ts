import { randomInt } from "node:crypto";
import {
  ObjectId,
  type Collection,
  type Document,
  type Filter,
  type WithId,
} from "mongodb";
import { z } from "zod";
import {
  DELIVERY_FEE,
  FREE_DELIVERY_MIN,
  ORDER_SOURCES,
  ORDER_STATUSES,
  type OrderSource,
  type OrderStatus,
} from "./constants";
import { getDb } from "./mongodb";
import {
  escapeRegex,
  getPageMeta,
  type PageMeta,
} from "./pagination";
import {
  getProductDocsByIds,
  initDb,
  type ProductDoc,
} from "./products";

export type OrderItem = {
  id: number;
  name: string;
  unit: string;
  price: number;
  qty: number;
  image: string;
};

export type OrderCustomer = {
  name: string;
  phone: string;
  address: string;
};

export type OrderStatusEvent = {
  status: OrderStatus;
  at: string;
};

export type OrderStatusEventDoc = {
  status: OrderStatus;
  at: Date;
};

export type OrderDoc = {
  _id: ObjectId;
  orderNumber: string;
  /** Secret, unguessable code printed on the invoice and used for tracking. */
  trackingCode: string;
  /** Which flow placed the order — the cart sidebar or the order form. */
  source: OrderSource;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
  statusHistory: OrderStatusEventDoc[];
  note: string;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminOrder = Omit<
  OrderDoc,
  "_id" | "createdAt" | "updatedAt" | "statusHistory"
> & {
  _id: string;
  createdAt: string;
  updatedAt: string;
  statusHistory: OrderStatusEvent[];
};

/** Everything the public invoice/tracking pages are allowed to see. */
export type PublicOrder = {
  orderNumber: string;
  trackingCode: string;
  source: OrderSource;
  customer: OrderCustomer;
  items: OrderItem[];
  subtotal: number;
  delivery: number;
  total: number;
  status: OrderStatus;
  statusHistory: OrderStatusEvent[];
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type OrderStatusFilter = "all" | OrderStatus;
export type OrderCounts = Record<OrderStatusFilter, number>;

export type AdminOrdersPageResult = {
  items: AdminOrder[];
  counts: OrderCounts;
  meta: PageMeta;
};

export const createOrderSchema = z.object({
  customer: z.object({
    name: z.string().trim().min(2, "আপনার নাম লিখুন").max(120),
    phone: z
      .string()
      .trim()
      .regex(/^01[0-9]{9}$/, "সঠিক মোবাইল নাম্বার দিন"),
    address: z.string().trim().min(5, "সম্পূর্ণ ঠিকানা লিখুন").max(500),
  }),
  items: z
    .array(
      z.object({
        id: z.coerce.number({ error: "সঠিক পণ্য নির্বাচন করুন" }).int(),
        qty: z.coerce
          .number({ error: "সঠিক পরিমাণ দিন" })
          .int()
          .min(1)
          .max(99),
      }),
    )
    .min(1, "অন্তত একটি পণ্য নির্বাচন করুন"),
  note: z.string().trim().max(300).optional(),
  source: z.enum(ORDER_SOURCES).default("form"),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;

const TRACKING_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const TRACKING_CODE_LENGTH = 8; // plus the "FF" prefix => 10 characters

function ordersCollection() {
  return getDb().then((db) => db.collection<OrderDoc>("orders"));
}

/**
 * Rebuilds a sensible history for orders created before status events were
 * tracked, so every order always exposes a complete timeline.
 */
export function synthesizeStatusHistory(
  doc: Pick<OrderDoc, "status" | "createdAt" | "updatedAt">,
): OrderStatusEventDoc[] {
  const history: OrderStatusEventDoc[] = [
    { status: "pending", at: doc.createdAt },
  ];
  if (doc.status !== "pending") {
    history.push({ status: doc.status, at: doc.updatedAt });
  }
  return history;
}

function serializeStatusHistory(
  doc: Pick<OrderDoc, "status" | "statusHistory" | "createdAt" | "updatedAt">,
): OrderStatusEvent[] {
  const history =
    Array.isArray(doc.statusHistory) && doc.statusHistory.length > 0
      ? doc.statusHistory
      : synthesizeStatusHistory(doc);
  return history.map((event) => ({
    status: event.status,
    at: event.at.toISOString(),
  }));
}

export function serializeOrder(doc: WithId<OrderDoc>): AdminOrder {
  return {
    _id: doc._id.toString(),
    orderNumber: doc.orderNumber,
    trackingCode: doc.trackingCode ?? "",
    source: doc.source ?? "form",
    customer: doc.customer,
    items: doc.items,
    subtotal: doc.subtotal,
    delivery: doc.delivery,
    total: doc.total,
    status: doc.status,
    statusHistory: serializeStatusHistory(doc),
    note: doc.note ?? "",
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

export function toPublicOrder(doc: WithId<OrderDoc>): PublicOrder {
  return {
    orderNumber: doc.orderNumber,
    trackingCode: doc.trackingCode ?? "",
    source: doc.source ?? "form",
    customer: doc.customer,
    items: doc.items,
    subtotal: doc.subtotal,
    delivery: doc.delivery,
    total: doc.total,
    status: doc.status,
    statusHistory: serializeStatusHistory(doc),
    note: doc.note ?? "",
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function randomTrackingCode(): string {
  let body = "";
  for (let index = 0; index < TRACKING_CODE_LENGTH; index += 1) {
    body += TRACKING_ALPHABET[randomInt(TRACKING_ALPHABET.length)];
  }
  return `FF${body}`;
}

async function uniqueTrackingCode(
  collection: Collection<OrderDoc>,
): Promise<string> {
  for (let attempt = 0; attempt < 10; attempt += 1) {
    const code = randomTrackingCode();
    const existing = await collection.findOne(
      { trackingCode: code },
      { projection: { _id: 1 } },
    );
    if (!existing) return code;
  }
  // Astronomically unlikely, but never return a duplicate.
  return `FF${randomTrackingCode()}${randomTrackingCode()}`;
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: unknown }).code === 11000
  );
}

let ordersInitPromise: Promise<void> | null = null;

/**
 * Creates the order indexes and backfills tracking codes / status history for
 * orders that were created before this feature existed. Safe to call often.
 */
export function initOrders(): Promise<void> {
  if (!ordersInitPromise) {
    ordersInitPromise = (async () => {
      const collection = await ordersCollection();

      await collection.createIndex({ createdAt: -1 }).catch(() => undefined);
      await collection.createIndex({ orderNumber: 1 }).catch(() => undefined);

      const stale = await collection
        .find({
          $or: [
            { trackingCode: { $exists: false } },
            { trackingCode: "" },
            { statusHistory: { $exists: false } },
            { statusHistory: { $size: 0 } },
            { source: { $exists: false } },
          ],
        })
        .toArray();

      for (const doc of stale) {
        const set: Partial<OrderDoc> = {};
        if (!doc.trackingCode) {
          set.trackingCode = await uniqueTrackingCode(collection);
        }
        if (!Array.isArray(doc.statusHistory) || doc.statusHistory.length === 0) {
          set.statusHistory = synthesizeStatusHistory(doc);
        }
        if (!doc.source) {
          set.source = "form";
        }
        if (Object.keys(set).length === 0) continue;

        try {
          await collection.updateOne({ _id: doc._id }, { $set: set });
        } catch (error) {
          if (!isDuplicateKeyError(error)) throw error;
          await collection.updateOne(
            { _id: doc._id },
            {
              $set: {
                ...set,
                trackingCode: await uniqueTrackingCode(collection),
              },
            },
          );
        }
      }

      await collection
        .createIndex(
          { trackingCode: 1 },
          { unique: true, sparse: true, name: "trackingCode_unique" },
        )
        .catch(() => undefined);
    })().catch((error) => {
      ordersInitPromise = null;
      throw error;
    });
  }
  return ordersInitPromise;
}

async function nextOrderNumber(): Promise<string> {
  const db = await getDb();
  const year = new Date().getFullYear();
  const counter = await db
    .collection<{ _id: string; seq: number }>("counters")
    .findOneAndUpdate(
      { _id: `order-${year}` },
      { $inc: { seq: 1 } },
      { upsert: true, returnDocument: "after" },
    );

  const seq = counter?.seq ?? 1;
  return `FF-${year}-${String(seq).padStart(4, "0")}`;
}

function normalizePhone(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.startsWith("880") && digits.length === 13) {
    return `0${digits.slice(3)}`;
  }
  return digits;
}

export async function createOrder(input: unknown) {
  await Promise.all([initDb(), initOrders()]);
  const parsed = createOrderSchema.parse(input);

  const ids = [...new Set(parsed.items.map((line) => line.id))];
  const docs = await getProductDocsByIds(ids);
  const byId = new Map(docs.map((doc) => [doc.id, doc]));

  const items: OrderItem[] = [];
  for (const line of parsed.items) {
    const product = byId.get(line.id);
    if (!product) continue;
    items.push({
      id: product.id,
      name: product.name,
      unit: product.unit,
      price: product.price,
      qty: line.qty,
      image: product.image,
    });
  }

  if (items.length === 0) {
    throw new Error("নির্বাচিত পণ্যগুলো আর পাওয়া যাচ্ছে না। পেজ রিনবান্ন করুন।");
  }

  const subtotal = items.reduce((sum, item) => sum + item.price * item.qty, 0);
  const delivery = subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  const total = subtotal + delivery;
  const orderNumber = await nextOrderNumber();
  const collection = await ordersCollection();
  const now = new Date();

  const doc: OrderDoc = {
    _id: new ObjectId(),
    orderNumber,
    trackingCode: await uniqueTrackingCode(collection),
    source: parsed.source,
    customer: parsed.customer,
    items,
    subtotal,
    delivery,
    total,
    status: "pending",
    statusHistory: [{ status: "pending", at: now }],
    note: parsed.note ?? "",
    createdAt: now,
    updatedAt: now,
  };

  for (let attempt = 0; attempt < 3; attempt += 1) {
    try {
      await collection.insertOne(doc);
      break;
    } catch (error) {
      if (!isDuplicateKeyError(error) || attempt === 2) throw error;
      doc.trackingCode = await uniqueTrackingCode(collection);
    }
  }

  return {
    orderNumber,
    trackingCode: doc.trackingCode,
    source: doc.source,
    subtotal,
    delivery,
    total,
    items,
  };
}

/**
 * Looks an order up by its secret tracking code, or by its invoice number when
 * the matching phone number is supplied. Invoice numbers are sequential, so
 * they are never enough on their own to reveal an order.
 */
export async function getOrderByCode(
  code: string,
  phone?: string,
): Promise<PublicOrder | null> {
  const clean = code.trim().toUpperCase();
  if (!clean) return null;

  await Promise.all([initDb(), initOrders()]);
  const collection = await ordersCollection();

  const byTracking = await collection.findOne({ trackingCode: clean });
  if (byTracking) return toPublicOrder(byTracking);

  const byNumber = await collection.findOne({ orderNumber: clean });
  if (!byNumber) return null;

  const digits = phone ? normalizePhone(phone) : "";
  if (!digits) return null;
  if (normalizePhone(byNumber.customer.phone) !== digits) return null;

  return toPublicOrder(byNumber);
}

export async function getAdminOrders(): Promise<AdminOrder[]> {
  await Promise.all([initDb(), initOrders()]);
  const collection = await ordersCollection();
  const docs = await collection.find().sort({ createdAt: -1 }).toArray();
  return docs.map(serializeOrder);
}

export async function getAdminOrdersPage({
  page,
  pageSize,
  status = "all",
  query = "",
}: {
  page: number;
  pageSize: number;
  status?: OrderStatusFilter;
  query?: string;
}): Promise<AdminOrdersPageResult> {
  await Promise.all([initDb(), initOrders()]);
  const collection = await ordersCollection();

  const conditions: Filter<OrderDoc>[] = [];
  if (status !== "all") conditions.push({ status });
  if (query) {
    const regex = new RegExp(escapeRegex(query), "i");
    conditions.push({
      $or: [
        { orderNumber: regex },
        { trackingCode: regex },
        { "customer.name": regex },
        { "customer.phone": regex },
        { "items.name": regex },
      ],
    } as Filter<OrderDoc>);
  }
  const filter: Filter<OrderDoc> =
    conditions.length > 0 ? { $and: conditions } : {};

  const [total, statusRows] = await Promise.all([
    collection.countDocuments(filter),
    collection
      .aggregate<{ _id: OrderStatus; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray(),
  ]);

  const counts: OrderCounts = {
    all: 0,
    pending: 0,
    confirmed: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  };
  for (const row of statusRows) {
    if (ORDER_STATUSES.includes(row._id)) {
      counts[row._id] = row.count;
      counts.all += row.count;
    }
  }

  const meta = getPageMeta(total, page, pageSize);
  const docs =
    meta.total > 0
      ? await collection
          .find(filter)
          .sort({ createdAt: -1 })
          .skip(meta.skip)
          .limit(meta.pageSize)
          .toArray()
      : [];

  return { items: docs.map(serializeOrder), counts, meta };
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus,
): Promise<AdminOrder | null> {
  if (!ObjectId.isValid(id) || !ORDER_STATUSES.includes(status)) return null;

  await initOrders();
  const collection = await ordersCollection();
  const existing = await collection.findOne({ _id: new ObjectId(id) });
  if (!existing) return null;

  if (existing.status === status) return serializeOrder(existing);

  const now = new Date();
  const updated = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: { status, updatedAt: now },
      $push: { statusHistory: { status, at: now } },
    },
    { returnDocument: "after" },
  );

  return updated ? serializeOrder(updated) : null;
}

export async function deleteOrder(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  const collection = await ordersCollection();
  const result = await collection.deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount === 1;
}

export type AdminCustomer = {
  phone: string;
  name: string;
  address: string;
  orders: number;
  spent: number;
  lastOrderAt: string;
};

export type CustomerSummary = {
  total: number;
  totalSpent: number;
  repeat: number;
};

export type AdminCustomersPageResult = {
  items: AdminCustomer[];
  summary: CustomerSummary;
  meta: PageMeta;
};

type CustomerRow = {
  _id: string;
  name: string;
  address: string;
  orders: number;
  spent: number;
  lastOrderAt: Date;
};

const customerBaseStages: Document[] = [
  { $match: { status: { $ne: "cancelled" } } },
  {
    $group: {
      _id: "$customer.phone",
      name: { $last: "$customer.name" },
      address: { $last: "$customer.address" },
      orders: { $sum: 1 },
      spent: { $sum: "$total" },
      lastOrderAt: { $max: "$createdAt" },
    },
  },
];

export async function getCustomers(): Promise<AdminCustomer[]> {
  await Promise.all([initDb(), initOrders()]);
  const collection = await ordersCollection();
  const rows = await collection
    .aggregate<CustomerRow>([
      ...customerBaseStages,
      { $sort: { spent: -1 } },
    ])
    .toArray();

  return rows.map((row) => ({
    phone: row._id,
    name: row.name,
    address: row.address,
    orders: row.orders,
    spent: row.spent,
    lastOrderAt: row.lastOrderAt.toISOString(),
  }));
}

export async function getCustomerSummary(): Promise<CustomerSummary> {
  await Promise.all([initDb(), initOrders()]);
  const collection = await ordersCollection();
  const rows = await collection
    .aggregate<CustomerSummary>([
      ...customerBaseStages,
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          totalSpent: { $sum: "$spent" },
          repeat: {
            $sum: { $cond: [{ $gt: ["$orders", 1] }, 1, 0] },
          },
        },
      },
    ])
    .toArray();

  return rows[0] ?? { total: 0, totalSpent: 0, repeat: 0 };
}

export async function getCustomersPage({
  page,
  pageSize,
  query = "",
}: {
  page: number;
  pageSize: number;
  query?: string;
}): Promise<AdminCustomersPageResult> {
  await Promise.all([initDb(), initOrders()]);
  const collection = await ordersCollection();

  const filteredStages: Document[] = [];
  if (query) {
    const regex = new RegExp(escapeRegex(query), "i");
    filteredStages.push({
      $match: {
        $or: [{ name: regex }, { _id: regex }, { address: regex }],
      },
    });
  }

  const [summary, totalRows] = await Promise.all([
    getCustomerSummary(),
    collection
      .aggregate<{ value: number }>([
        ...customerBaseStages,
        ...filteredStages,
        { $count: "value" },
      ])
      .toArray(),
  ]);

  const total = totalRows[0]?.value ?? 0;
  const meta = getPageMeta(total, page, pageSize);
  const rows =
    meta.total > 0
      ? await collection
          .aggregate<CustomerRow>([
            ...customerBaseStages,
            ...filteredStages,
            { $sort: { spent: -1, lastOrderAt: -1 } },
            { $skip: meta.skip },
            { $limit: meta.pageSize },
          ])
          .toArray()
      : [];

  return {
    items: rows.map((row) => ({
      phone: row._id,
      name: row.name,
      address: row.address,
      orders: row.orders,
      spent: row.spent,
      lastOrderAt: row.lastOrderAt.toISOString(),
    })),
    summary,
    meta,
  };
}

export type DashboardStats = {
  revenue: number;
  totalOrders: number;
  pendingOrders: number;
  deliveredOrders: number;
  cancelledOrders: number;
  productCount: number;
  customerCount: number;
  averageOrder: number;
  recentOrders: AdminOrder[];
  statusCounts: Record<OrderStatus, number>;
  topProducts: { id: number; name: string; qty: number; revenue: number }[];
  week: {
    days: { key: string; label: string; revenue: number; orders: number }[];
    revenue: number;
    orders: number;
  };
};

export async function getDashboardStats(): Promise<DashboardStats> {
  await Promise.all([initDb(), initOrders()]);
  const db = await getDb();
  const orders = db.collection<OrderDoc>("orders");
  const products = db.collection<ProductDoc>("products");

  const [
    totalOrders,
    pendingOrders,
    deliveredOrders,
    cancelledOrders,
    revenueAgg,
    productCount,
    phones,
    recentDocs,
    statusAgg,
    topAgg,
  ] = await Promise.all([
    orders.countDocuments(),
    orders.countDocuments({ status: "pending" }),
    orders.countDocuments({ status: "delivered" }),
    orders.countDocuments({ status: "cancelled" }),
    orders
      .aggregate<{ _id: null; sum: number }>([
        { $match: { status: { $ne: "cancelled" } } },
        { $group: { _id: null, sum: { $sum: "$total" } } },
      ])
      .toArray(),
    products.countDocuments(),
    orders.distinct("customer.phone"),
    orders.find().sort({ createdAt: -1 }).limit(6).toArray(),
    orders
      .aggregate<{ _id: OrderStatus; count: number }>([
        { $group: { _id: "$status", count: { $sum: 1 } } },
      ])
      .toArray(),
    orders
      .aggregate<{
        _id: number;
        name: string;
        qty: number;
        revenue: number;
      }>([
        { $match: { status: { $ne: "cancelled" } } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.id",
            name: { $first: "$items.name" },
            qty: { $sum: "$items.qty" },
            revenue: {
              $sum: { $multiply: ["$items.price", "$items.qty"] },
            },
          },
        },
        { $sort: { qty: -1 } },
        { $limit: 5 },
      ])
      .toArray(),
  ]);

  const revenue = revenueAgg[0]?.sum ?? 0;
  const paidOrders = Math.max(totalOrders - cancelledOrders, 0);

  const statusCounts = ORDER_STATUSES.reduce(
    (acc, status) => {
      acc[status] = 0;
      return acc;
    },
    {} as Record<OrderStatus, number>,
  );
  for (const row of statusAgg) {
    if (row._id in statusCounts) statusCounts[row._id] = row.count;
  }

  const keyFormatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Dhaka",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  const labelFormatter = new Intl.DateTimeFormat("bn-BD", {
    timeZone: "Asia/Dhaka",
    day: "2-digit",
    month: "short",
  });

  const now = new Date();
  const days: DashboardStats["week"]["days"] = [];
  const indexByKey = new Map<string, number>();

  for (let offset = 6; offset >= 0; offset -= 1) {
    const day = new Date(now);
    day.setHours(12, 0, 0, 0);
    day.setDate(day.getDate() - offset);
    const key = keyFormatter.format(day);
    indexByKey.set(key, days.length);
    days.push({
      key,
      label: labelFormatter.format(day),
      revenue: 0,
      orders: 0,
    });
  }

  const since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const weekDocs = await orders
    .find({
      createdAt: { $gte: since },
      status: { $ne: "cancelled" },
    })
    .project<{ createdAt: Date; total: number }>({ createdAt: 1, total: 1 })
    .toArray();

  for (const doc of weekDocs) {
    const index = indexByKey.get(keyFormatter.format(doc.createdAt));
    if (index === undefined) continue;
    days[index].revenue += doc.total;
    days[index].orders += 1;
  }

  const weekRevenue = days.reduce((sum, day) => sum + day.revenue, 0);
  const weekOrders = days.reduce((sum, day) => sum + day.orders, 0);

  return {
    revenue,
    totalOrders,
    pendingOrders,
    deliveredOrders,
    cancelledOrders,
    productCount,
    customerCount: phones.length,
    averageOrder: paidOrders > 0 ? Math.round(revenue / paidOrders) : 0,
    recentOrders: recentDocs.map(serializeOrder),
    statusCounts,
    topProducts: topAgg.map((row) => ({
      id: row._id,
      name: row.name,
      qty: row.qty,
      revenue: row.revenue,
    })),
    week: { days, revenue: weekRevenue, orders: weekOrders },
  };
}
