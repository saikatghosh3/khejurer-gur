import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  ALLOWED_IMAGE_TYPES,
  MAX_MEDIA_BYTES,
  MAX_MEDIA_LABEL,
  deleteMediaByUrl,
  saveMedia,
} from "@/lib/media";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "ছবিটি সঠিকভাবে পাঠানো হয়নি।" },
      { status: 400 },
    );
  }

  const file = form.get("file");
  if (!file || typeof file === "string") {
    return NextResponse.json(
      { error: "কোনো ছবি পাওয়া যায়নি।" },
      { status: 400 },
    );
  }

  if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "শুধু JPG, PNG, WebP বা AVIF ছবি আপলোড করুন।" },
      { status: 415 },
    );
  }

  if (file.size === 0) {
    return NextResponse.json(
      { error: "ছবিটি খালি।" },
      { status: 400 },
    );
  }

  if (file.size > MAX_MEDIA_BYTES) {
    return NextResponse.json(
      { error: `ছবির সাইজ সর্বোচ্চ ${MAX_MEDIA_LABEL} হতে পারবে।` },
      { status: 413 },
    );
  }

  try {
    const data = Buffer.from(await file.arrayBuffer());
    const media = await saveMedia({
      data,
      contentType: file.type,
      filename: file.name || "product-image",
    });
    return NextResponse.json(media, { status: 201 });
  } catch (error) {
    console.error("media upload failed:", error);
    return NextResponse.json(
      { error: "ছবি সংরক্ষণ করা যায়নি। আবার চেষ্টা করুন।" },
      { status: 500 },
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const url =
    body && typeof body === "object" && "url" in body ? body.url : null;

  if (typeof url !== "string" || !url.startsWith("/api/media/")) {
    return NextResponse.json(
      { error: "সঠিক ছবির তথ্য দিন।" },
      { status: 400 },
    );
  }

  try {
    await deleteMediaByUrl(url);
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("media delete failed:", error);
    return NextResponse.json(
      { error: "ছবি মুছে ফেলা যায়নি।" },
      { status: 500 },
    );
  }
}
