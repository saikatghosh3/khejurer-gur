import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSession } from "@/lib/auth";
import {
  deleteProduct,
  productInputSchema,
  updateProduct,
} from "@/lib/products";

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
    const input = productInputSchema.parse(body);
    const product = await updateProduct(id, input);
    if (!product) {
      return NextResponse.json(
        { error: "প্রোডাক্টটি পাওয়া যায়নি।" },
        { status: 404 },
      );
    }
    return NextResponse.json({ product });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।" },
        { status: 400 },
      );
    }
    console.error("admin product PATCH failed:", error);
    return NextResponse.json(
      { error: "প্রোডাক্ট আপডেট করা যায়নি।" },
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
    const removed = await deleteProduct(id);
    if (!removed) {
      return NextResponse.json(
        { error: "প্রোডাক্টটি পাওয়া যায়নি।" },
        { status: 404 },
      );
    }
    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("admin product DELETE failed:", error);
    return NextResponse.json(
      { error: "প্রোডাক্ট মুছে ফেলা যায়নি।" },
      { status: 500 },
    );
  }
}
