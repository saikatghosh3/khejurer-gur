import { ObjectId, type Document, type WithId } from "mongodb";
import { z } from "zod";
import { seedReviews } from "@/data/reviews";
import type { StoreReview } from "@/types/review";
import { bn } from "./constants";
import { getDb } from "./mongodb";
import {
  escapeRegex,
  getPageMeta,
  type PageMeta,
} from "./pagination";

export type { StoreReview };

export const REVIEW_STATUSES = ["pending", "approved"] as const;
export const REVIEW_SOURCES = ["admin", "customer"] as const;

export type ReviewStatus = (typeof REVIEW_STATUSES)[number];
export type ReviewSource = (typeof REVIEW_SOURCES)[number];

export type ReviewDoc = {
  name: string;
  location: string;
  rating: number;
  text: string;
  verified: boolean;
  status: ReviewStatus;
  source: ReviewSource;
  createdAt: Date;
  updatedAt: Date;
};

export type AdminReview = {
  _id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  verified: boolean;
  status: ReviewStatus;
  source: ReviewSource;
  createdAt: string;
  updatedAt: string;
  dateLabel: string;
};

export type ReviewSummary = {
  total: number;
  pending: number;
  approved: number;
  average: number;
};

export type ReviewStatusFilter = "all" | ReviewStatus;
export type AdminReviewsPageResult = {
  items: AdminReview[];
  counts: ReviewSummary;
  meta: PageMeta;
};

const COLLECTION = "reviews";
const DAY = 24 * 60 * 60 * 1000;

const reviewStatusSchema = z.enum(REVIEW_STATUSES);
const nameField = z
  .string()
  .trim()
  .min(2, "নাম কমপক্ষে ২ অক্ষরের হতে হবে")
  .max(80, "নাম অনেক বড় হয়ে গেছে");
const locationField = z
  .string()
  .trim()
  .max(60, "এলাকার নাম অনেক বড় হয়ে গেছে");
const ratingField = z.coerce
  .number({ error: "রেটিং দিন" })
  .int("রেটিং পূর্ণ সংখ্যা হতে হবে")
  .min(1, "কমপক্ষে ১ স্টার দিন")
  .max(5, "সর্বোচ্চ ৫ স্টার দেওয়া যাবে");
const textField = z
  .string()
  .trim()
  .min(3, "আপনার মতামত লিখুন")
  .max(1200, "মতামত অনেক বড় হয়ে গেছে");

export const publicReviewSchema = z.object({
  name: nameField,
  location: locationField.optional().default(""),
  rating: ratingField,
  text: textField,
  website: z.string().max(200).optional(),
});

export const adminReviewCreateSchema = z.object({
  name: nameField,
  location: locationField.optional().default(""),
  rating: ratingField,
  text: textField,
  verified: z.boolean().optional().default(true),
  status: reviewStatusSchema.optional().default("approved"),
});

export const adminReviewUpdateSchema = z.object({
  name: nameField.optional(),
  location: locationField.optional(),
  rating: ratingField.optional(),
  text: textField.optional(),
  verified: z.boolean().optional(),
  status: reviewStatusSchema.optional(),
});

export type PublicReviewInput = z.infer<typeof publicReviewSchema>;
export type AdminReviewCreateInput = z.infer<typeof adminReviewCreateSchema>;
export type AdminReviewUpdateInput = z.infer<typeof adminReviewUpdateSchema>;

function reviewsCollection() {
  return getDb().then((db) => db.collection<ReviewDoc>(COLLECTION));
}

let reviewInitPromise: Promise<void> | null = null;

export function initReviews(): Promise<void> {
  if (!reviewInitPromise) {
    reviewInitPromise = (async () => {
      const db = await getDb();
      const existing = await db
        .listCollections({ name: COLLECTION })
        .toArray();
      const collection = db.collection<ReviewDoc>(COLLECTION);

      await collection
        .createIndex({ status: 1, createdAt: -1 })
        .catch(() => undefined);

      if (existing.length === 0) {
        const now = Date.now();
        await collection.insertMany(
          seedReviews.map((review, index) => {
            const createdAt = new Date(
              now - review.daysAgo * DAY - index * 60_000,
            );
            return {
              name: review.name,
              location: review.location,
              rating: review.rating,
              text: review.text,
              verified: review.verified,
              status: "approved" as const,
              source: "admin" as const,
              createdAt,
              updatedAt: createdAt,
            };
          }),
        );
      }
    })().catch((error) => {
      reviewInitPromise = null;
      throw error;
    });
  }
  return reviewInitPromise;
}

export function relativeBn(date: Date, now = new Date()): string {
  const diff = Math.max(0, now.getTime() - date.getTime());
  const minute = 60_000;
  const hour = 60 * minute;
  const day = 24 * hour;

  if (diff < minute) return "এইমাত্র";
  if (diff < hour) return `${bn(Math.floor(diff / minute))} মিনিট আগে`;
  if (diff < day) return `${bn(Math.floor(diff / hour))} ঘণ্টা আগে`;

  const days = Math.floor(diff / day);
  if (days < 7) return `${bn(days)} দিন আগে`;
  if (days < 30) return `${bn(Math.floor(days / 7))} সপ্তাহ আগে`;
  if (days < 365) return `${bn(Math.floor(days / 30))} মাস আগে`;
  return `${bn(Math.floor(days / 365))} বছর আগে`;
}

function toStoreReview(doc: WithId<ReviewDoc>): StoreReview {
  return {
    id: doc._id.toString(),
    name: doc.name,
    location: doc.location ?? "",
    rating: doc.rating,
    text: doc.text,
    date: relativeBn(new Date(doc.createdAt)),
    verified: Boolean(doc.verified),
    user: doc.source === "customer",
  };
}

export function serializeReview(doc: WithId<ReviewDoc>): AdminReview {
  return {
    _id: doc._id.toString(),
    name: doc.name,
    location: doc.location ?? "",
    rating: doc.rating,
    text: doc.text,
    verified: Boolean(doc.verified),
    status: doc.status,
    source: doc.source,
    createdAt: new Date(doc.createdAt).toISOString(),
    updatedAt: new Date(doc.updatedAt).toISOString(),
    dateLabel: relativeBn(new Date(doc.createdAt)),
  };
}

function fallbackReviews(): StoreReview[] {
  const now = new Date();
  return seedReviews.map((review, index) => {
    const createdAt = new Date(
      now.getTime() - review.daysAgo * DAY - index * 60_000,
    );
    return {
      id: `seed-${index + 1}`,
      name: review.name,
      location: review.location,
      rating: review.rating,
      text: review.text,
      date: relativeBn(createdAt, now),
      verified: review.verified,
      user: false,
    };
  });
}

export async function getStoreReviews(): Promise<StoreReview[]> {
  try {
    await initReviews();
    const collection = await reviewsCollection();
    const docs = await collection
      .find({ status: "approved" })
      .sort({ createdAt: -1 })
      .limit(60)
      .toArray();
    return docs.map(toStoreReview);
  } catch (error) {
    console.error("getStoreReviews failed, using bundled reviews:", error);
    return fallbackReviews();
  }
}

export async function getAdminReviews(): Promise<AdminReview[]> {
  await initReviews();
  const collection = await reviewsCollection();
  const docs = await collection.find().toArray();
  docs.sort((a, b) => {
    if (a.status !== b.status) return a.status === "pending" ? -1 : 1;
    return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
  });
  return docs.map(serializeReview);
}

export async function getAdminReviewsPage({
  page,
  pageSize,
  status = "all",
  query = "",
}: {
  page: number;
  pageSize: number;
  status?: ReviewStatusFilter;
  query?: string;
}): Promise<AdminReviewsPageResult> {
  await initReviews();
  const collection = await reviewsCollection();

  const filters: Document[] = [];
  if (status !== "all") filters.push({ $match: { status } });
  if (query) {
    const regex = new RegExp(escapeRegex(query), "i");
    filters.push({
      $match: {
        $or: [{ name: regex }, { text: regex }, { location: regex }],
      },
    });
  }

  const [totalRows, countRows] = await Promise.all([
    collection
      .aggregate<{ value: number }>([...filters, { $count: "value" }])
      .toArray(),
    collection
      .aggregate<{
        _id: ReviewStatus;
        count: number;
        average: number;
      }>([
        {
          $group: {
            _id: "$status",
            count: { $sum: 1 },
            average: { $avg: "$rating" },
          },
        },
      ])
      .toArray(),
  ]);

  const counts: ReviewSummary = {
    total: 0,
    pending: 0,
    approved: 0,
    average: 0,
  };
  for (const row of countRows) {
    counts[row._id] = row.count;
    counts.total += row.count;
    if (row._id === "approved") {
      counts.average = Math.round((row.average ?? 0) * 10) / 10;
    }
  }

  const total = totalRows[0]?.value ?? 0;
  const meta = getPageMeta(total, page, pageSize);
  const docs =
    meta.total > 0
      ? await collection
          .aggregate<WithId<ReviewDoc>>([
            ...filters,
            {
              $addFields: {
                statusRank: {
                  $cond: [{ $eq: ["$status", "pending"] }, 0, 1],
                },
              },
            },
            { $sort: { statusRank: 1, createdAt: -1 } },
            { $skip: meta.skip },
            { $limit: meta.pageSize },
            { $project: { statusRank: 0 } },
          ])
          .toArray()
      : [];

  return { items: docs.map(serializeReview), counts, meta };
}

export async function createCustomerReview(
  input: PublicReviewInput,
): Promise<void> {
  await initReviews();
  const collection = await reviewsCollection();
  const now = new Date();
  await collection.insertOne({
    name: input.name,
    location: input.location ?? "",
    rating: input.rating,
    text: input.text,
    verified: false,
    status: "pending",
    source: "customer",
    createdAt: now,
    updatedAt: now,
  });
}

export async function createAdminReview(
  input: AdminReviewCreateInput,
): Promise<AdminReview> {
  await initReviews();
  const collection = await reviewsCollection();
  const now = new Date();
  const doc: ReviewDoc = {
    name: input.name,
    location: input.location ?? "",
    rating: input.rating,
    text: input.text,
    verified: input.verified,
    status: input.status,
    source: "admin",
    createdAt: now,
    updatedAt: now,
  };
  const result = await collection.insertOne(doc);
  return serializeReview({ ...doc, _id: result.insertedId });
}

export async function updateReview(
  id: string,
  input: AdminReviewUpdateInput,
): Promise<AdminReview | null> {
  if (!ObjectId.isValid(id)) return null;
  await initReviews();
  const collection = await reviewsCollection();

  const updates: Partial<ReviewDoc> = { updatedAt: new Date() };
  if (input.name !== undefined) updates.name = input.name;
  if (input.location !== undefined) updates.location = input.location;
  if (input.rating !== undefined) updates.rating = input.rating;
  if (input.text !== undefined) updates.text = input.text;
  if (input.verified !== undefined) updates.verified = input.verified;
  if (input.status !== undefined) updates.status = input.status;

  const updated = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: updates },
    { returnDocument: "after" },
  );
  return updated ? serializeReview(updated) : null;
}

export async function approveReview(id: string): Promise<AdminReview | null> {
  return updateReview(id, { status: "approved" });
}

export async function deleteReview(id: string): Promise<boolean> {
  if (!ObjectId.isValid(id)) return false;
  await initReviews();
  const collection = await reviewsCollection();
  const result = await collection.deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount === 1;
}

export async function getReviewSummary(): Promise<ReviewSummary> {
  await initReviews();
  const collection = await reviewsCollection();
  const [total, pending, approved, averageAgg] = await Promise.all([
    collection.countDocuments(),
    collection.countDocuments({ status: "pending" }),
    collection.countDocuments({ status: "approved" }),
    collection
      .aggregate<{ _id: null; average: number }>([
        { $match: { status: "approved" } },
        { $group: { _id: null, average: { $avg: "$rating" } } },
      ])
      .toArray(),
  ]);

  return {
    total,
    pending,
    approved,
    average: Math.round((averageAgg[0]?.average ?? 0) * 10) / 10,
  };
}
