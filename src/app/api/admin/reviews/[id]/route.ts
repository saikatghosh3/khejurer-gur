import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSession } from "@/lib/auth";
import {
  adminReviewUpdateSchema,
  deleteReview,
  updateReview,
} from "@/lib/reviews";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, context: Context) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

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
    const input = adminReviewUpdateSchema.parse(body);
    const review = await updateReview(id, input);
    if (!review) {
      return NextResponse.json(
        { error: "রিভিউটি পাওয়া যায়নি।" },
        { status: 404 },
      );
    }
    return NextResponse.json({ review });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।" },
        { status: 400 },
      );
    }
    console.error("admin review PATCH failed:", error);
    return NextResponse.json(
      { error: "রিভিউ আপডেট করা যায়নি।" },
      { status: 500 },
    );
  }
}

export async function DELETE(_request: Request, context: Context) {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;

  try {
    const removed = await deleteReview(id);
    if (!removed) {
      return NextResponse.json(
        { error: "রিভিউটি পাওয়া যায়নি।" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin review DELETE failed:", error);
    return NextResponse.json(
      { error: "রিভিউ মুছে ফেলা যায়নি।" },
      { status: 500 },
    );
  }
}
