import { ObjectId, type Filter, type WithId } from "mongodb";
import { z } from "zod";
import { products as seedProducts } from "@/data/products";
import type { Product } from "@/types/product";
import { deleteMediaByUrl } from "./media";
import { getDb } from "./mongodb";
import {
  escapeRegex,
  getPageMeta,
  type PageMeta,
} from "./pagination";

export type ProductDoc = Product & {
  active: boolean;
  stock: number;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminProduct = Product & {
  _id: string;
  active: boolean;
  stock: number;
  createdAt: string;
  updatedAt: string;
};

export type AdminProductCounts = {
  total: number;
  active: number;
  inactive: number;
};

export type AdminProductsPageResult = {
  items: AdminProduct[];
  counts: AdminProductCounts;
  meta: PageMeta;
};

const COLLECTION = "products";

const optionalNumber = z.preprocess(
  (value) =>
    value === "" || value === null || value === undefined ? undefined : value,
  z.coerce
    .number({ error: "সঠিক সংখ্যা দিন" })
    .int("পূর্ণ সংখ্যা দিন")
    .positive("শূন্যের বেশি হতে হবে")
    .optional(),
);

export const productInputSchema = z.object({
  name: z.string().trim().min(1, "প্রোডাক্টের নাম দিন").max(120),
  price: z.coerce
    .number({ error: "সঠিক দাম দিন" })
    .int("পূর্ণ সংখ্যা দিন")
    .min(0, "দাম ঋণাত্মক হতে পারে না"),
  oldPrice: optionalNumber,
  description: z.string().trim().max(600).default(""),
  unit: z.string().trim().max(60).default("১ কেজি"),
  image: z
    .string()
    .trim()
    .min(1, "প্রোডাক্টের ছবি যোগ করুন")
    .max(2000)
    .refine(
      (value) =>
        /^https:\/\/\S+$/i.test(value) ||
        (value.startsWith("/") && !value.startsWith("//")),
      "সঠিক ছবি আপলোড করুন অথবা https লিংক দিন",
    ),
  stock: z.coerce
    .number({ error: "সঠিক স্টক দিন" })
    .int("পূর্ণ সংখ্যা দিন")
    .min(0, "স্টক ঋণাত্মক হতে পারে না")
    .default(0),
  active: z.boolean().default(true),
});

export type ProductInput = z.infer<typeof productInputSchema>;

function productsCollection() {
  return getDb().then((db) => db.collection<ProductDoc>(COLLECTION));
}

let initPromise: Promise<void> | null = null;

/** Creates indexes and seeds the catalogue with the original products once. */
export function initDb(): Promise<void> {
  if (!initPromise) {
    initPromise = (async () => {
      const db = await getDb();
      const existing = await db
        .listCollections({ name: COLLECTION })
        .toArray();

      await db
        .collection(COLLECTION)
        .createIndex({ id: 1 }, { unique: true })
        .catch(() => undefined);
      await db
        .collection("orders")
        .createIndex({ createdAt: -1 })
        .catch(() => undefined);

      if (existing.length === 0) {
        const now = new Date();
        await db.collection(COLLECTION).insertMany(
          seedProducts.map((product) => ({
            ...product,
            active: true,
            stock: 50,
            createdAt: now,
            updatedAt: now,
          })),
        );
      }
    })().catch((error) => {
      initPromise = null;
      throw error;
    });
  }
  return initPromise;
}

function toStoreProduct(doc: WithId<ProductDoc>): Product {
  return {
    id: doc.id,
    name: doc.name,
    price: doc.price,
    oldPrice: doc.oldPrice,
    description: doc.description,
    image: doc.image,
    unit: doc.unit,
  };
}

export function serializeProduct(doc: WithId<ProductDoc>): AdminProduct {
  return {
    _id: doc._id.toString(),
    id: doc.id,
    name: doc.name,
    price: doc.price,
    oldPrice: doc.oldPrice,
    description: doc.description,
    image: doc.image,
    unit: doc.unit,
    stock: doc.stock,
    active: doc.active,
    createdAt: doc.createdAt?.toISOString() ?? new Date().toISOString(),
    updatedAt: doc.updatedAt?.toISOString() ?? new Date().toISOString(),
  };
}

/**
 * Products used by the storefront. Falls back to the bundled catalogue when
 * the database is unreachable so the landing page always renders.
 */
export async function getStoreProducts(): Promise<Product[]> {
  try {
    await initDb();
    const collection = await productsCollection();
    const docs = await collection
      .find({ active: true })
      .sort({ id: 1 })
      .toArray();
    return docs.map(toStoreProduct);
  } catch (error) {
    console.error("getStoreProducts failed, using bundled products:", error);
    return seedProducts;
  }
}

export async function getAdminProducts(): Promise<AdminProduct[]> {
  await initDb();
  const collection = await productsCollection();
  const docs = await collection.find().sort({ id: 1 }).toArray();
  return docs.map(serializeProduct);
}

export async function getAdminProductsPage({
  page,
  pageSize,
  query = "",
}: {
  page: number;
  pageSize: number;
  query?: string;
}): Promise<AdminProductsPageResult> {
  await initDb();
  const collection = await productsCollection();

  const filter: Filter<ProductDoc> = query
    ? {
        $or: [
          { name: new RegExp(escapeRegex(query), "i") },
          { unit: new RegExp(escapeRegex(query), "i") },
        ],
      }
    : {};

  const [total, active, filteredTotal] = await Promise.all([
    collection.countDocuments(),
    collection.countDocuments({ active: true }),
    collection.countDocuments(filter),
  ]);

  const meta = getPageMeta(filteredTotal, page, pageSize);
  const docs =
    meta.total > 0
      ? await collection
          .find(filter)
          .sort({ id: 1 })
          .skip(meta.skip)
          .limit(meta.pageSize)
          .toArray()
      : [];

  return {
    items: docs.map(serializeProduct),
    counts: {
      total,
      active,
      inactive: Math.max(0, total - active),
    },
    meta,
  };
}

export async function createProduct(
  input: ProductInput,
): Promise<AdminProduct> {
  await initDb();
  const collection = await productsCollection();
  const last = await collection.find().sort({ id: -1 }).limit(1).next();
  const nextId = (last?.id ?? 0) + 1;
  const now = new Date();

  const doc: ProductDoc = {
    id: nextId,
    name: input.name,
    price: input.price,
    oldPrice: input.oldPrice,
    description: input.description,
    image: input.image,
    unit: input.unit,
    stock: input.stock,
    active: input.active,
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(doc);
  return serializeProduct({ ...doc, _id: result.insertedId });
}

export async function updateProduct(
  id: string,
  input: ProductInput,
): Promise<AdminProduct | null> {
  if (!ObjectId.isValid(id)) return null;
  await initDb();
  const collection = await productsCollection();
  const existing = await collection.findOne({ _id: new ObjectId(id) });
  if (!existing) return null;

  const updated = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    {
      $set: {
        name: input.name,
        price: input.price,
        oldPrice: input.oldPrice,
        description: input.description,
        image: input.image,
        unit: input.unit,
        stock: input.stock,
        active: input.active,
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );

  if (updated && existing.image && existing.image !== input.image) {
    await deleteMediaByUrl(existing.image).catch((error) => {
      console.error("old product image cleanup failed:", error);
    });
  }

  return updated ? serializeProduct(updated) : null;
}

export async function deleteProduct(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  await initDb();
  const collection = await productsCollection();
  const existing = await collection.findOne({ _id: new ObjectId(id) });
  if (!existing) return false;

  const result = await collection.deleteOne({ _id: new ObjectId(id) });
  if (result.deletedCount === 1 && existing.image) {
    await deleteMediaByUrl(existing.image).catch((error) => {
      console.error("product image cleanup failed:", error);
    });
  }
  return result.deletedCount === 1;
}

export async function getProductDocsByIds(ids: number[]) {
  if (ids.length === 0) return [];
  const collection = await productsCollection();
  return collection.find({ id: { $in: ids }, active: true }).toArray();
}
