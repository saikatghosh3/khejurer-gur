import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSession } from "@/lib/auth";
import {
  adminReviewCreateSchema,
  createAdminReview,
  getAdminReviews,
} from "@/lib/reviews";

export async function GET() {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const reviews = await getAdminReviews();
    return NextResponse.json({ reviews });
  } catch (error) {
    console.error("admin reviews GET failed:", error);
    return NextResponse.json(
      { error: "রিভিউ তালিকা লোড করা যায়নি।" },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "অনুরোধটি সঠিকভাবে পাঠানো হয়নি।" },
      { status: 400 },
    );
  }

  try {
    const input = adminReviewCreateSchema.parse(body);
    const review = await createAdminReview(input);
    return NextResponse.json({ review }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।" },
        { status: 400 },
      );
    }
    console.error("admin review POST failed:", error);
    return NextResponse.json(
      { error: "রিভিউ সংরক্ষণ করা যায়নি।" },
      { status: 500 },
    );
  }
}
