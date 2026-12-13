import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getSession } from "@/lib/auth";
import {
  createProduct,
  getAdminProducts,
  productInputSchema,
} from "@/lib/products";

export async function GET() {
  if (!(await getSession())) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const products = await getAdminProducts();
    return NextResponse.json({ products });
  } catch (error) {
    console.error("admin products GET failed:", error);
    return NextResponse.json(
      { error: "প্রোডাক্ট তালিকা লোড করা যায়নি।" },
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
    const input = productInputSchema.parse(body);
    const product = await createProduct(input);
    return NextResponse.json({ product }, { status: 201 });
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: error.issues[0]?.message ?? "তথ্যগুলো সঠিকভাবে দিন।" },
        { status: 400 },
      );
    }
    console.error("admin product POST failed:", error);
    return NextResponse.json(
      { error: "প্রোডাক্ট সংরক্ষণ করা যায়নি।" },
      { status: 500 },
    );
  }
}
