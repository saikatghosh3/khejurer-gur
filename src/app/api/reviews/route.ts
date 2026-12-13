import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { createCustomerReview, publicReviewSchema } from "@/lib/reviews";

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "অনুরোধটি সঠিকভাবে পাঠানো হয়নি।" },
      { status: 400 },
    );
  }

  if (
    body &&
    typeof body === "object" &&
    "website" in body &&
    typeof body.website === "string" &&
    body.website.trim().length > 0
  ) {
    return NextResponse.json({ ok: true });
  }

  const ip =
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local";

  if (!rateLimit(`review:${ip}`, 5, 10 * 60 * 1000)) {
    return NextResponse.json(
      { error: "অনেকবার মতামত পাঠানো হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।" },
      { status: 429 },
    );
  }

  try {
    const input = publicReviewSchema.parse(body);
    await createCustomerReview(input);
    return NextResponse.json(
      { ok: true, message: "আপনার মতামত পর্যালোচনার জন্য জমা হয়েছে।" },
      { status: 201 },
    );
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।" },
        { status: 400 },
      );
    }
    console.error("public review POST failed:", error);
    return NextResponse.json(
      { error: "মতামত জমা দেওয়া যায়নি। আবার চেষ্টা করুন।" },
      { status: 500 },
    );
  }
}
