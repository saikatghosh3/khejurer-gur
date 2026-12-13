import { Binary, ObjectId } from "mongodb";
import { getDb } from "./mongodb";

const COLLECTION = "media";

export const MAX_MEDIA_BYTES = 6 * 1024 * 1024;
export const MAX_MEDIA_LABEL = "৬ মেগাবাইট";

export const ALLOWED_IMAGE_TYPES = new Map<string, string>([
  ["image/jpeg", "jpg"],
  ["image/png", "png"],
  ["image/webp", "webp"],
  ["image/avif", "avif"],
]);

type MediaDoc = {
  filename: string;
  contentType: string;
  size: number;
  data: Binary;
  createdAt: Date;
};

export type SavedMedia = {
  id: string;
  url: string;
  size: number;
  contentType: string;
};

export function mediaIdFromUrl(url: string): string | null {
  const match = /^\/api\/media\/([a-f0-9]{24})$/i.exec(url.trim());
  return match?.[1] ?? null;
}

export async function saveMedia(input: {
  data: Buffer;
  contentType: string;
  filename: string;
}): Promise<SavedMedia> {
  const db = await getDb();
  const collection = db.collection<MediaDoc>(COLLECTION);
  await collection
    .createIndex({ createdAt: -1 })
    .catch(() => undefined);

  const doc: MediaDoc = {
    filename: input.filename.slice(0, 200),
    contentType: input.contentType,
    size: input.data.length,
    data: new Binary(input.data),
    createdAt: new Date(),
  };

  const result = await collection.insertOne(doc);
  const id = result.insertedId.toString();

  return {
    id,
    url: `/api/media/${id}`,
    size: doc.size,
    contentType: doc.contentType,
  };
}

export async function getMedia(
  id: string,
): Promise<{ data: Buffer; contentType: string } | null> {
  if (!ObjectId.isValid(id)) return null;
  const db = await getDb();
  const doc = await db
    .collection<MediaDoc>(COLLECTION)
    .findOne({ _id: new ObjectId(id) });
  if (!doc) return null;

  const raw = doc.data as unknown;
  const data = Buffer.isBuffer(raw)
    ? raw
    : Buffer.from((raw as Binary).buffer);

  return { data, contentType: doc.contentType };
}

export async function deleteMediaByUrl(url: string): Promise<void> {
  const id = mediaIdFromUrl(url);
  if (!id) return;

  const db = await getDb();
  const inUse = await db
    .collection("products")
    .countDocuments({ image: url });
  if (inUse > 0) return;

  await db.collection<MediaDoc>(COLLECTION).deleteOne({
    _id: new ObjectId(id),
  });
}
